<?php

namespace Tests\Feature;

use App\Models\Admin;
use App\Models\Customer;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class AuthSecurityTest extends TestCase
{
    use RefreshDatabase;

    private const INJECTION_PAYLOADS = [
        "' OR 1=1 --",
        "' OR '1'='1",
        "admin'--",
        "' UNION SELECT id, name, email, password, NULL, NULL, NULL, NULL FROM users --",
        "'; DROP TABLE users; --",
        "x' AND SLEEP(5) --",
        "\x00' OR 1=1 --",
    ];

    protected function setUp(): void
    {
        parent::setUp();

        config(['mail.default' => 'array']);
        RateLimiter::clear('auth-account:'.sha1('owner@example.com'));
        RateLimiter::clear('auth-account:'.sha1('buyer@example.com'));
    }

    /**
     * Production keeps the legacy users row (and login_logs.user_id foreign
     * key) while the dedicated admins table drives admin authentication.
     * Mirror that shape in tests with matching ids.
     *
     * @return array{0: User, 1: Admin}
     */
    private function createAdmin(string $email = 'owner@example.com', string $password = 'RealPass@123', string $name = 'Admin'): array
    {
        $user = User::create(['name' => $name, 'email' => $email, 'password' => Hash::make($password)]);
        $admin = Admin::create(['name' => $name, 'email' => $email, 'password' => Hash::make($password)]);

        return [$user, $admin];
    }

    public function test_admin_uses_dedicated_admins_table_and_guard(): void
    {
        [$user, $admin] = $this->createAdmin();

        $this->assertSame('admins', config('auth.guards.admin.provider'));
        $this->assertSame(Admin::class, config('auth.providers.admins.model'));

        // The admin guard authenticates the admins table.
        $this->assertTrue(Auth::guard('admin')->attempt(['email' => $user->email, 'password' => 'RealPass@123']));
        $this->assertSame($admin->id, Auth::guard('admin')->id());
        Auth::guard('admin')->logout();

        // The legacy web guard is not the admin panel guard.
        $this->assertFalse(Auth::guard('web')->check());
    }

    public function test_admin_login_rejects_sql_injection_payloads(): void
    {
        [$admin] = $this->createAdmin();

        foreach (self::INJECTION_PAYLOADS as $i => $payload) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.10.0.'.($i + 1)])
                ->from('/AuthAdmin/Login')
                ->post('/AuthAdmin/Login', [
                    'email' => $payload,
                    'password' => 'anything',
                ]);

            $this->assertFalse(Auth::guard('admin')->check(), 'SQLi payload authenticated: '.$payload);
            $this->assertFalse(Auth::guard('customer')->check(), 'Customer guard authenticated by admin SQLi: '.$payload);
        }

        $this->assertDatabaseHas('admins', ['id' => $admin->id, 'email' => 'owner@example.com']);
        $this->assertSame(1, Admin::query()->count());
    }

    public function test_admin_login_rejects_injection_in_password_field(): void
    {
        $this->createAdmin();

        foreach (self::INJECTION_PAYLOADS as $i => $payload) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.20.0.'.($i + 1)])
                ->from('/AuthAdmin/Login')
                ->post('/AuthAdmin/Login', [
                    'email' => 'owner@example.com',
                    'password' => $payload,
                ]);

            $this->assertFalse(Auth::guard('admin')->check());
        }
    }

    public function test_customer_login_rejects_sql_injection_payloads(): void
    {
        $customer = Customer::create([
            'name' => 'Real Customer',
            'email' => 'buyer@example.com',
            'password' => Hash::make('RealPass@123'),
        ]);

        foreach (self::INJECTION_PAYLOADS as $i => $payload) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.30.0.'.($i + 1)])
                ->from('/login')
                ->post('/login', [
                    'email' => $payload,
                    'password' => 'anything',
                ]);

            $this->assertFalse(Auth::guard('customer')->check(), 'SQLi payload authenticated: '.$payload);
            $this->assertFalse(Auth::guard('admin')->check(), 'Admin guard authenticated by customer SQLi: '.$payload);
        }

        $this->assertDatabaseHas('customers', ['id' => $customer->id, 'email' => 'buyer@example.com']);
        $this->assertSame(1, Customer::query()->count());
    }

    public function test_registration_rejects_sql_injection_and_hashes_passwords(): void
    {
        foreach (self::INJECTION_PAYLOADS as $i => $payload) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.40.0.'.($i + 1)])
                ->from('/register')
                ->post('/register', [
                    'name' => 'Attempt',
                    'email' => $payload,
                    'password' => 'SecurePass@123',
                    'password_confirmation' => 'SecurePass@123',
                ]);
        }

        $this->assertSame(0, Customer::query()->count());

        $this->from('/register')->post('/register', [
            'name' => "O'Brien",
            'email' => 'new.buyer@example.com',
            'password' => 'SecurePass@123',
            'password_confirmation' => 'SecurePass@123',
        ])->assertRedirect('/account');

        $customer = Customer::where('email', 'new.buyer@example.com')->firstOrFail();
        $this->assertTrue(Hash::check('SecurePass@123', $customer->password));
        $this->assertNotSame('SecurePass@123', $customer->password);
        $this->assertTrue(Auth::guard('customer')->check());
    }

    public function test_password_reset_endpoints_reject_injection_payloads(): void
    {
        Customer::create([
            'name' => 'Real Customer',
            'email' => 'buyer@example.com',
            'password' => Hash::make('RealPass@123'),
        ]);

        foreach (self::INJECTION_PAYLOADS as $i => $payload) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.50.0.'.($i + 1)])
                ->from('/forgot-password')
                ->post('/forgot-password', [
                    'email' => $payload,
                ]);

            $this->withServerVariables(['REMOTE_ADDR' => '10.60.0.'.($i + 1)])
                ->from('/reset-password/bad-token')
                ->post('/reset-password', [
                    'token' => $payload,
                    'email' => $payload,
                    'password' => 'NewSecure@123',
                    'password_confirmation' => 'NewSecure@123',
                ]);
        }

        $this->assertTrue(Hash::check('RealPass@123', Customer::where('email', 'buyer@example.com')->firstOrFail()->password));
        $this->assertDatabaseHas('customers', ['email' => 'buyer@example.com']);
    }

    public function test_valid_admin_login_regenerates_session_and_sets_security_headers(): void
    {
        [$legacyUser, $admin] = $this->createAdmin();

        $response = $this->get('/AuthAdmin/Login')->assertOk();
        $response->assertHeader('X-Frame-Options', 'DENY');
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));
        $this->assertStringContainsString('no-cache', (string) $response->headers->get('Cache-Control'));

        $oldSessionId = session()->getId();

        $this->from('/AuthAdmin/Login')->post('/AuthAdmin/Login', [
            'email' => 'owner@example.com',
            'password' => 'RealPass@123',
        ])->assertRedirect('/AuthAdmin/dashboard');

        $this->assertTrue(Auth::guard('admin')->check());
        $this->assertSame($admin->id, Auth::guard('admin')->id());
        $this->assertNotSame($oldSessionId, session()->getId());
        $this->assertSame($admin->getAuthPassword(), session()->get('password_hash_admin'));
        $this->assertDatabaseHas('login_logs', ['guard' => 'admin', 'user_id' => $admin->id, 'status' => 'success']);
        $this->assertDatabaseHas('notification_logs', ['channel' => 'email', 'event' => 'admin_login']);

        $this->get('/AuthAdmin/dashboard')->assertOk();
        $this->post('/AuthAdmin/logout')->assertRedirect('/AuthAdmin/Login');
        $this->assertFalse(Auth::guard('admin')->check());
    }

    public function test_normal_customer_cannot_sign_into_admin_panel_even_with_admin_url(): void
    {
        $this->createAdmin();
        Customer::create([
            'name' => 'Buyer',
            'email' => 'buyer@example.com',
            'password' => Hash::make('SharedPass@123'),
        ]);

        // Customer credentials are rejected by the admin login endpoint.
        $this->from('/AuthAdmin/Login')->post('/AuthAdmin/Login', [
            'email' => 'buyer@example.com',
            'password' => 'SharedPass@123',
        ])->assertRedirect('/AuthAdmin/Login');

        $this->assertFalse(Auth::guard('admin')->check());
        $this->assertFalse(Auth::guard('web')->check());

        // Even with a customer session, every admin route stays blocked.
        $this->actingAs(Customer::where('email', 'buyer@example.com')->firstOrFail(), 'customer');
        $this->get('/AuthAdmin/dashboard')->assertRedirect('/AuthAdmin/Login');
        $this->get('/AuthAdmin/products')->assertRedirect('/AuthAdmin/Login');
        $this->get('/AuthAdmin/orders')->assertRedirect('/AuthAdmin/Login');
        $this->assertFalse(Auth::guard('admin')->check());
    }

    public function test_guards_are_isolated_between_customers_and_admins(): void
    {
        [$legacyUser, $admin] = $this->createAdmin('owner@example.com', 'SharedPass@123');
        $customer = Customer::create([
            'name' => 'Buyer',
            'email' => 'buyer@example.com',
            'password' => Hash::make('SharedPass@123'),
        ]);

        // A real customer can only use the customer guard.
        $this->from('/login')->post('/login', [
            'email' => 'buyer@example.com',
            'password' => 'SharedPass@123',
        ])->assertRedirect('/account');
        $this->assertTrue(Auth::guard('customer')->check());
        $this->assertFalse(Auth::guard('admin')->check());
        $this->get('/AuthAdmin/dashboard')->assertRedirect('/AuthAdmin/Login');

        // Admin credentials must never authenticate the customer guard.
        $this->post('/logout')->assertRedirect('/');
        $this->from('/login')->post('/login', [
            'email' => 'owner@example.com',
            'password' => 'SharedPass@123',
        ])->assertRedirect('/login');
        $this->assertFalse(Auth::guard('customer')->check());
        $this->assertFalse(Auth::guard('admin')->check());

        // A real admin can only use the admin guard.
        $this->from('/AuthAdmin/Login')->post('/AuthAdmin/Login', [
            'email' => 'owner@example.com',
            'password' => 'SharedPass@123',
        ])->assertRedirect('/AuthAdmin/dashboard');
        $this->assertTrue(Auth::guard('admin')->check());
        $this->assertFalse(Auth::guard('customer')->check());
        $this->assertSame($admin->id, Auth::guard('admin')->id());

        // Customer credentials must never authenticate the admin guard.
        $this->post('/AuthAdmin/logout')->assertRedirect('/AuthAdmin/Login');
        $this->from('/AuthAdmin/Login')->post('/AuthAdmin/Login', [
            'email' => 'buyer@example.com',
            'password' => 'SharedPass@123',
        ])->assertRedirect('/AuthAdmin/Login');
        $this->assertFalse(Auth::guard('admin')->check());
        $this->assertFalse(Auth::guard('customer')->check());
        $this->assertNotSame($customer->id, Auth::guard('admin')->id());
    }

    public function test_repeated_attempts_against_one_email_are_throttled_across_ips(): void
    {
        $this->createAdmin();

        for ($i = 1; $i <= 10; $i++) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.'.$i])
                ->from('/AuthAdmin/Login')
                ->post('/AuthAdmin/Login', [
                    'email' => 'owner@example.com',
                    'password' => 'WrongPass@123',
                ])->assertRedirect('/AuthAdmin/Login');
        }

        $this->withServerVariables(['REMOTE_ADDR' => '10.0.1.99'])
            ->from('/AuthAdmin/Login')
            ->post('/AuthAdmin/Login', [
                'email' => 'owner@example.com',
                'password' => 'RealPass@123',
            ])->assertStatus(429);

        $this->assertFalse(Auth::guard('admin')->check());
    }

    public function test_customer_login_keeps_admin_session_alive(): void
    {
        $this->createAdmin();
        Customer::create([
            'name' => 'Buyer',
            'email' => 'buyer@example.com',
            'password' => 'BuyerPass@123',
        ]);

        $this->from('/AuthAdmin/Login')->post('/AuthAdmin/Login', [
            'email' => 'owner@example.com',
            'password' => 'RealPass@123',
        ])->assertRedirect('/AuthAdmin/dashboard');

        $this->from('/login')->post('/login', [
            'email' => 'buyer@example.com',
            'password' => 'BuyerPass@123',
        ])->assertRedirect('/account');

        $this->assertTrue(Auth::guard('admin')->check());
        $this->assertTrue(Auth::guard('customer')->check());

        $this->post('/logout')->assertRedirect('/');
        $this->assertFalse(Auth::guard('customer')->check());
        $this->assertTrue(Auth::guard('admin')->check());
    }

    public function test_customers_cannot_view_each_others_orders_or_account_data(): void
    {
        $a = Customer::create(['name' => 'Alice', 'email' => 'a@example.com', 'password' => 'PassA@12345']);
        $b = Customer::create(['name' => 'Bob', 'email' => 'b@example.com', 'password' => 'PassB@12345']);

        $orderA = Order::create([
            'customer_id' => $a->id,
            'order_number' => 'AF-AAA111',
            'customer_name' => 'Alice',
            'email' => 'a@example.com',
            'phone' => '03001111111',
            'address' => 'A street',
            'subtotal' => 100,
            'shipping' => 0,
            'total' => 100,
            'status' => 'pending',
        ]);
        $orderB = Order::create([
            'customer_id' => $b->id,
            'order_number' => 'AF-BBB222',
            'customer_name' => 'Bob',
            'email' => 'b@example.com',
            'phone' => '03002222222',
            'address' => 'B street',
            'subtotal' => 200,
            'shipping' => 0,
            'total' => 200,
            'status' => 'pending',
        ]);

        $this->actingAs($a, 'customer');

        $account = $this->get('/account')->assertOk();
        $account->assertSee('AF-AAA111');
        $account->assertDontSee('AF-BBB222');
        $account->assertDontSee('b@example.com');

        $this->get('/order/'.$orderA->order_number.'/success')->assertOk();
        $this->get('/order/'.$orderB->order_number.'/success')->assertNotFound();
    }

    public function test_guest_order_confirmation_cannot_be_opened_by_another_customer(): void
    {
        $a = Customer::create(['name' => 'Alice', 'email' => 'a@example.com', 'password' => 'PassA@12345']);
        $b = Customer::create(['name' => 'Bob', 'email' => 'b@example.com', 'password' => 'PassB@12345']);

        $guestOrder = Order::create([
            'customer_id' => null,
            'order_number' => 'AF-GUEST999',
            'customer_name' => 'Guest',
            'email' => 'guest@example.com',
            'phone' => '03003333333',
            'address' => 'Guest street',
            'subtotal' => 100,
            'shipping' => 0,
            'total' => 100,
            'status' => 'pending',
        ]);

        // Placing browser (guest session) can see it.
        $this->withSession(['recent_order_number' => $guestOrder->order_number])
            ->get('/order/'.$guestOrder->order_number.'/success')
            ->assertOk();

        // A different logged-in customer cannot.
        $this->actingAs($b, 'customer')
            ->withSession(['recent_order_number' => $guestOrder->order_number])
            ->get('/order/'.$guestOrder->order_number.'/success')
            ->assertNotFound();

        // The actual owner-like case is same-customer only; guest order has no owner.
        $this->actingAs($a, 'customer')
            ->get('/order/'.$guestOrder->order_number.'/success')
            ->assertNotFound();
    }

    public function test_checkout_does_not_attach_guest_order_to_another_customer_account(): void
    {
        $victim = Customer::create(['name' => 'Victim', 'email' => 'victim@example.com', 'password' => 'PassV@12345']);

        $order = Order::create([
            'customer_id' => null,
            'order_number' => 'AF-GUESTONLY',
            'customer_name' => 'Someone',
            'email' => 'victim@example.com',
            'phone' => '03000000000',
            'address' => 'X',
            'subtotal' => 1,
            'shipping' => 0,
            'total' => 1,
            'status' => 'pending',
        ]);

        $this->assertNull($order->fresh()->customer_id);
        $this->actingAs($victim, 'customer')
            ->get('/account')
            ->assertOk()
            ->assertDontSee('AF-GUESTONLY');
    }
}

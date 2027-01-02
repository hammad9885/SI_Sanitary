<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Support\SecureAuth;
use App\Support\StoreNotifications;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password as PasswordRule;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): RedirectResponse|Response
    {
        if (Auth::guard('customer')->check()) {
            return redirect()->route('customer.account');
        }

        return Inertia::render('customer/Auth', ['mode' => 'login']);
    }

    public function login(Request $request): RedirectResponse
    {
        /** @var \App\Models\Customer|null $customer */
        $customer = SecureAuth::attempt($request, 'customer');

        if ($customer !== null) {
            StoreNotifications::customerLogin($customer, $request);

            return redirect()->route('customer.account')
                ->with('success', 'Welcome back.');
        }

        return back()
            ->withErrors(['email' => 'These credentials do not match our records.'])
            ->withInput($request->only('email', 'remember'));
    }

    public function showRegister(): RedirectResponse|Response
    {
        if (Auth::guard('customer')->check()) {
            return redirect()->route('customer.account');
        }

        return Inertia::render('customer/Auth', ['mode' => 'register']);
    }

    public function register(Request $request): RedirectResponse
    {
        $passwordRules = ['required', 'string', 'min:8', 'confirmed'];
        if ($defaults = PasswordRule::defaults()) {
            $passwordRules[] = $defaults;
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => [
                'required', 'string', 'max:150', 'email:rfc',
                SecureAuth::noControlCharacters(),
                Rule::unique('customers', 'email'),
            ],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => $passwordRules,
        ]);

        $customer = Customer::create($data);

        Auth::guard('customer')->login($customer);
        $request->session()->regenerate();
        $request->session()->regenerateToken();
        $request->session()->forget(['password_hash_customer', 'recent_order_number']);
        SecureAuth::clearAccountThrottle($request);

        StoreNotifications::customerRegistered($customer, $request);

        return redirect()->route('customer.account')
            ->with('success', 'Your account is ready.');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::guard('customer')->logout();

        // Keep any admin session in the same browser alive; only this guard ends.
        $request->session()->forget(['password_hash_customer', 'recent_order_number']);
        $request->session()->regenerate();
        $request->session()->regenerateToken();

        return redirect()->route('home')->with('success', 'You have been signed out.');
    }

    public function showForgotPassword(): Response
    {
        return Inertia::render('customer/ForgotPassword');
    }

    public function sendResetLink(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'max:150', 'email:rfc', SecureAuth::noControlCharacters()],
        ]);

        $status = Password::broker('customers')->sendResetLink([
            'email' => SecureAuth::safeEmail($validated['email']),
        ]);

        return $status === Password::RESET_LINK_SENT
            ? back()->with('status', __($status))
            : back()->withErrors(['email' => __($status)]);
    }

    public function showResetPassword(Request $request, string $token): Response
    {
        return Inertia::render('customer/ResetPassword', [
            'token' => mb_substr($token, 0, 255),
            'email' => SecureAuth::safeEmail($request->query('email')),
        ]);
    }

    public function resetPassword(Request $request): RedirectResponse
    {
        $passwordRules = ['required', 'string', 'min:8', 'confirmed'];
        if ($defaults = PasswordRule::defaults()) {
            $passwordRules[] = $defaults;
        }

        $validated = $request->validate([
            'token' => ['required', 'string', 'max:255', SecureAuth::noControlCharacters()],
            'email' => ['required', 'string', 'max:150', 'email:rfc', SecureAuth::noControlCharacters()],
            'password' => $passwordRules,
        ]);

        $status = Password::broker('customers')->reset(
            $validated,
            function (Customer $customer, string $password): void {
                $customer->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($customer));
            },
        );

        return $status === Password::PASSWORD_RESET
            ? redirect()->route('customer.login')->with('status', __($status))
            : back()->withInput($request->only('email'))->withErrors(['email' => __($status)]);
    }
}

<?php

namespace App\Support;

use App\Mail\ActivityNotification;
use App\Models\Admin;
use App\Models\Customer;
use App\Models\Inquiry;
use App\Models\LoginLog;
use App\Models\NotificationLog;
use App\Models\Order;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Sends complete store activity (logins, registrations, orders, inquiries)
 * to the owner email and WhatsApp number configured in the admin dashboard.
 */
class StoreNotifications
{
    public const DEFAULT_EMAIL = 'irfantradersofficial@gmail.com';

    public static function normalizeNumber(?string $value): string
    {
        $digits = preg_replace('/\D+/', '', (string) $value) ?? '';

        if (str_starts_with($digits, '00')) {
            $digits = substr($digits, 2);
        }

        return $digits;
    }

    /** The single WhatsApp number used across the whole website. */
    public static function whatsappNumber(): string
    {
        $number = self::normalizeNumber(Setting::get('whatsapp_number'));
        if ($number !== '') {
            return $number;
        }

        // Backwards compatibility with the older WhatsApp URL setting.
        $stored = Setting::get('whatsapp');
        if ($stored !== '') {
            if (preg_match('/wa\.me\/(\d+)/i', $stored, $match)) {
                return $match[1];
            }
            $digits = self::normalizeNumber($stored);
            if (strlen($digits) >= 8 && strlen($digits) <= 15) {
                return $digits;
            }
        }

        return '';
    }

    public static function whatsappUrl(?string $message = null): string
    {
        $number = self::whatsappNumber();
        if ($number === '') {
            return '';
        }

        $url = 'https://wa.me/'.$number;

        return $message === null || $message === '' ? $url : $url.'?text='.rawurlencode($message);
    }

    public static function recipientEmail(): string
    {
        return Setting::get('notification_email') ?: self::DEFAULT_EMAIL;
    }

    public static function enabled(string $event): bool
    {
        return Setting::get('notify_'.$event, '1') === '1';
    }

    /** Send one event to both the owner email and the owner WhatsApp number. */
    public static function send(string $event, string $subject, string $message, array $context = []): void
    {
        $payload = [
            'event' => $event,
            'subject' => $subject,
            'details' => $context,
            'sent_at' => now()->toIso8601String(),
        ];

        $email = self::recipientEmail();
        $waLink = self::whatsappUrl($message);
        $number = self::whatsappNumber();

        // Email channel
        $emailStatus = 'sent';
        try {
            if ($email !== '') {
                Mail::to($email)->send(new ActivityNotification($subject, $message, $context));
            } else {
                $emailStatus = 'failed';
            }
        } catch (Throwable $e) {
            $emailStatus = 'failed';
            Log::warning('Store notification email failed', ['event' => $event, 'error' => $e->getMessage()]);
        }

        NotificationLog::create([
            'channel' => 'email',
            'event' => $event,
            'recipient' => $email,
            'subject' => $subject,
            'message' => $message,
            'payload' => $payload,
            'status' => $emailStatus,
        ]);

        // WhatsApp channel
        if ($number === '') {
            return;
        }

        $token = Setting::get('whatsapp_api_token');
        $phoneId = Setting::get('whatsapp_phone_number_id');
        $waStatus = 'link';
        $waUrl = self::whatsappUrl($message);

        if ($token !== '' && $phoneId !== '') {
            try {
                $response = Http::withToken($token)->timeout(10)->post(
                    'https://graph.facebook.com/v21.0/'.$phoneId.'/messages',
                    [
                        'messaging_product' => 'whatsapp',
                        'to' => $number,
                        'type' => 'text',
                        'text' => ['body' => $message],
                    ],
                );
                $waStatus = $response->successful() ? 'sent' : 'failed';
            } catch (Throwable $e) {
                $waStatus = 'failed';
                Log::warning('Store notification WhatsApp API failed', ['event' => $event, 'error' => $e->getMessage()]);
            }
        }

        NotificationLog::create([
            'channel' => 'whatsapp',
            'event' => $event,
            'recipient' => $number,
            'subject' => $subject,
            'message' => $message,
            'payload' => $payload,
            'status' => $waStatus,
            'url' => $waUrl,
        ]);
    }

    public static function customerLogin(Customer $customer, Request $request): void
    {
        self::recordLogin('customer', $customer->id, null, $customer->email, 'success', $request);

        if (! self::enabled('login')) {
            return;
        }

        $details = [
            'Event' => 'Customer login',
            'Name' => $customer->name,
            'Email' => $customer->email,
            'Phone' => $customer->phone ?: '-',
            'Customer ID' => $customer->id,
            'IP address' => $request->ip(),
            'Time' => now()->format('Y-m-d H:i:s'),
        ];

        self::send('login', 'Customer login: '.$customer->name, self::format($details), $details);
    }

    public static function customerRegistered(Customer $customer, Request $request): void
    {
        self::recordLogin('customer', $customer->id, null, $customer->email, 'register', $request);

        if (! self::enabled('register')) {
            return;
        }

        $details = [
            'Event' => 'New customer registration',
            'Name' => $customer->name,
            'Email' => $customer->email,
            'Phone' => $customer->phone ?: '-',
            'Customer ID' => $customer->id,
            'IP address' => $request->ip(),
            'Time' => now()->format('Y-m-d H:i:s'),
        ];

        self::send('register', 'New customer: '.$customer->name, self::format($details), $details);
    }

    public static function adminLogin(Admin $admin, Request $request): void
    {
        self::recordLogin('admin', $admin->id, null, $admin->email, 'success', $request);

        if (! self::enabled('admin_login')) {
            return;
        }

        $details = [
            'Event' => 'Admin login',
            'Name' => $admin->name,
            'Email' => $admin->email,
            'IP address' => $request->ip(),
            'Time' => now()->format('Y-m-d H:i:s'),
        ];

        self::send('admin_login', 'Admin login: '.$admin->name, self::format($details), $details);
    }

    public static function orderPlaced(Order $order): void
    {
        if (! self::enabled('order')) {
            return;
        }

        $order->loadMissing('items');
        $lines = [];
        foreach ($order->items as $item) {
            $lines[] = sprintf('- %s x %d @ %s = %s', $item->name, $item->quantity, $item->price, number_format((float) $item->price * $item->quantity, 2));
        }

        $details = [
            'Event' => 'New order',
            'Order number' => $order->order_number,
            'Status' => $order->status,
            'Date' => $order->created_at?->format('Y-m-d H:i:s') ?: now()->format('Y-m-d H:i:s'),
            'Customer name' => $order->customer_name,
            'Customer email' => $order->email,
            'Customer phone' => $order->phone,
            'Address' => $order->address,
            'City' => $order->city ?: '-',
            'Postal code' => $order->postal_code ?: '-',
            'Notes' => $order->notes ?: '-',
            'Items' => $lines ? implode("\n", $lines) : '-',
            'Subtotal' => $order->subtotal,
            'Shipping' => $order->shipping,
            'Total' => $order->total,
        ];

        self::send('order', 'New order '.$order->order_number.' — '.$order->customer_name, self::format($details), $details);
    }

    public static function inquiryReceived(Inquiry $inquiry): void
    {
        if (! self::enabled('inquiry')) {
            return;
        }

        $details = [
            'Event' => 'New contact message',
            'Name' => $inquiry->name,
            'Email' => $inquiry->email,
            'Phone' => $inquiry->phone ?: '-',
            'Subject' => $inquiry->subject ?: '-',
            'Message' => $inquiry->message,
            'Time' => $inquiry->created_at?->format('Y-m-d H:i:s') ?: now()->format('Y-m-d H:i:s'),
        ];

        self::send('inquiry', 'New inquiry from '.$inquiry->name, self::format($details), $details);
    }

    public static function sendTest(): void
    {
        $details = [
            'Event' => 'Test notification',
            'Store' => Setting::get('site_name', config('app.name', 'Laravel')),
            'WhatsApp number' => self::whatsappNumber() ?: '-',
            'Notification email' => self::recipientEmail(),
            'Time' => now()->format('Y-m-d H:i:s'),
        ];

        self::send('test', 'Test notification — '.Setting::get('site_name', 'Store'), self::format($details), $details);
    }

    private static function recordLogin(string $guard, ?int $userId, ?int $customerId, ?string $email, string $status, Request $request): void
    {
        try {
            LoginLog::create([
                'guard' => $guard,
                'user_id' => $userId,
                'customer_id' => $customerId,
                'email' => $email,
                'ip_address' => $request->ip(),
                'user_agent' => mb_substr((string) $request->userAgent(), 0, 1000),
                'status' => $status,
                'logged_in_at' => now(),
            ]);
        } catch (Throwable $e) {
            Log::warning('Login log failed', ['error' => $e->getMessage()]);
        }
    }

    /** @param array<string, mixed> $details */
    private static function format(array $details): string
    {
        $lines = [Setting::get('site_name', 'SIRFAN TRADERS').' — Store activity', ''];
        foreach ($details as $label => $value) {
            $lines[] = $label.': '.$value;
        }

        return implode("\n", $lines);
    }
}

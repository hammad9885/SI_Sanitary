<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NotificationLog;
use App\Models\Setting;
use App\Support\StoreNotifications;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WhatsAppController extends Controller
{
    public const KEYS = [
        'whatsapp_number', 'notification_email',
        'notify_login', 'notify_register', 'notify_order', 'notify_inquiry', 'notify_admin_login',
        'whatsapp_api_token', 'whatsapp_phone_number_id',
    ];

    public const TOGGLE_KEYS = [
        'notify_login', 'notify_register', 'notify_order', 'notify_inquiry', 'notify_admin_login',
    ];

    private function settingsPayload(): array
    {
        return [
            'settings' => Setting::allValues(),
            'logs' => NotificationLog::latest()->limit(40)->get(),
            'whatsappUrl' => StoreNotifications::whatsappUrl(),
            'recipientEmail' => StoreNotifications::recipientEmail(),
        ];
    }

    /** Admin page: GET /AuthAdmin/whatsapp */
    public function edit(): Response
    {
        return Inertia::render('admin/WhatsApp', $this->settingsPayload());
    }

    /** JSON API: GET /AuthAdmin/api/get-WhatsApp */
    public function show(): JsonResponse
    {
        return response()->json([
            'whatsapp_number' => StoreNotifications::whatsappNumber(),
            'whatsapp_url' => StoreNotifications::whatsappUrl(),
            'notification_email' => StoreNotifications::recipientEmail(),
            'notifications' => [
                'login' => StoreNotifications::enabled('login'),
                'register' => StoreNotifications::enabled('register'),
                'order' => StoreNotifications::enabled('order'),
                'inquiry' => StoreNotifications::enabled('inquiry'),
                'admin_login' => StoreNotifications::enabled('admin_login'),
            ],
        ]);
    }

    /** Save WhatsApp number + notification settings. */
    public function update(Request $request): RedirectResponse
    {
        $this->saveSettings($request);

        return back()->with('success', 'WhatsApp number and notification settings saved.');
    }

    /** JSON API: PUT /AuthAdmin/api/put-WhatsApp */
    public function saveApi(Request $request): JsonResponse
    {
        $this->saveSettings($request);

        return $this->show();
    }

    /** JSON API: POST /AuthAdmin/api/post-WhatsAppTest */
    public function test(): RedirectResponse
    {
        StoreNotifications::sendTest();

        return back()->with('success', 'Test notification sent to email and WhatsApp.');
    }

    private function saveSettings(Request $request): void
    {
        $request->validate([
            'whatsapp_number' => ['nullable', 'string', 'max:40', function ($attribute, $value, $fail) {
                if ($value === null || trim($value) === '') {
                    return;
                }
                $digits = StoreNotifications::normalizeNumber((string) $value);
                if (strlen($digits) < 8 || strlen($digits) > 15) {
                    $fail('Enter a valid WhatsApp number with country code (e.g. +92 300 1234567).');
                }
            }],
            'notification_email' => ['nullable', 'email', 'max:150'],
            'whatsapp_api_token' => ['nullable', 'string', 'max:500'],
            'whatsapp_phone_number_id' => ['nullable', 'string', 'max:100'],
        ]);

        foreach (self::KEYS as $key) {
            if (in_array($key, self::TOGGLE_KEYS, true)) {
                Setting::set($key, $request->boolean($key) ? '1' : '0');
                continue;
            }

            if (! $request->exists($key)) {
                continue;
            }

            $value = trim((string) $request->input($key));
            if ($key === 'whatsapp_number') {
                $value = $value === '' ? '' : StoreNotifications::normalizeNumber($value);
            }

            Setting::set($key, mb_substr($value, 0, 5000));
        }

        // Keep the site-wide WhatsApp URL in sync so every place on the website
        // (footer icon, floating button, header icon) uses this exact number.
        $url = StoreNotifications::whatsappUrl();
        if ($url !== '') {
            Setting::set('whatsapp', $url);
        }
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\Html;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactPageController extends Controller
{
    /** Every Contact page key managed by the dedicated Contact Page editor. */
    public const KEYS = [
        'contact_page_eyebrow', 'contact_page_title', 'contact_page_intro',
        'contact_visit_label', 'contact_call_label', 'contact_email_label', 'contact_hours_label',
        'contact_address', 'contact_phone', 'contact_email', 'business_hours',
        'contact_success_message',
        'contact_map_show', 'contact_map_heading',
        'contact_map_embed', 'contact_map_link', 'contact_map_link_text',
    ];

    public const TOGGLE_KEYS = [
        'contact_map_show',
    ];

    public const LINK_KEYS = [
        'contact_map_link',
    ];

    public function edit(): Response
    {
        return Inertia::render('admin/ContactPage', [
            'settings' => Setting::allValues(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [];

        foreach (self::LINK_KEYS as $key) {
            $rules[$key] = ['nullable', 'string', 'max:500', function ($attribute, $value, $fail) {
                if ($value !== null && $value !== '' && ! Html::safeUrl((string) $value)) {
                    $fail('Use a valid http(s) link.');
                }
            }];
        }

        $rules['contact_email'] = ['nullable', 'email', 'max:150'];
        $rules['contact_phone'] = ['nullable', 'string', 'max:50'];

        $rules['contact_map_embed'] = ['nullable', 'string', 'max:2000', function ($attribute, $value, $fail) {
            if ($value === null || trim((string) $value) === '') {
                return;
            }

            $url = self::extractMapEmbedUrl((string) $value);
            $parts = parse_url($url);
            $host = strtolower($parts['host'] ?? '');
            $allowedHosts = ['google.com', 'www.google.com', 'maps.google.com', 'www.maps.google.com'];

            if (
                ($parts['scheme'] ?? '') !== 'https'
                || ! in_array($host, $allowedHosts, true)
                || ! str_starts_with($parts['path'] ?? '', '/maps')
            ) {
                $fail('Paste a valid Google Maps embed URL or the full embed iframe code.');
            }
        }];

        foreach (self::KEYS as $key) {
            if (! isset($rules[$key])) {
                $rules[$key] = ['nullable', 'string'];
            }
        }

        $request->validate($rules);

        foreach (self::KEYS as $key) {
            if (in_array($key, self::TOGGLE_KEYS, true)) {
                if ($request->exists($key)) {
                    Setting::set($key, $request->boolean($key) ? '1' : '0');
                }

                continue;
            }

            if ($key === 'contact_map_embed') {
                // Store only the clean iframe src URL, even if the admin pasted
                // the full <iframe ...> embed snippet.
                if ($request->exists($key)) {
                    Setting::set($key, self::extractMapEmbedUrl((string) $request->input($key, '')));
                }

                continue;
            }

            if ($request->exists($key)) {
                Setting::set($key, mb_substr((string) $request->input($key), 0, 5000));
            }
        }

        return back()->with('success', 'Contact page content saved.');
    }

    /** Accept either a maps URL or a full Google Maps embed iframe snippet. */
    public static function extractMapEmbedUrl(string $value): string
    {
        $value = trim($value);

        if ($value === '') {
            return '';
        }

        if (preg_match('/src\s*=\s*["\']([^"\']+)["\']/i', $value, $matches)) {
            $value = html_entity_decode($matches[1], ENT_QUOTES);
        }

        return trim($value);
    }
}

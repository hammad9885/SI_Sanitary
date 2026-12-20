<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\Html;
use App\Support\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    /** Every editable key in the admin settings screen. */
    public const KEYS = [
        'site_name', 'logo_text', 'logo_image', 'tagline',
        'hero_badge', 'hero_title', 'hero_subtitle', 'hero_description',
        'hero_primary_text', 'hero_primary_link', 'hero_secondary_text',
        'hero_secondary_link', 'hero_image',
        'about_title', 'about_text', 'about_image',
        'contact_email', 'contact_phone', 'contact_address', 'business_hours',
        'footer_about', 'facebook', 'instagram', 'whatsapp', 'youtube',
        'currency', 'free_shipping_threshold', 'shipping_fee',
    ];

    /** @return array<string, string> */
    public const FILE_FOLDERS = [
        'logo_image' => 'settings',
        'hero_image' => 'settings',
        'about_image' => 'settings',
    ];

    public function index(): Response
    {
        return Inertia::render('admin/Settings', [
            'settings' => Setting::allValues(),
            'keys' => self::KEYS,
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [];
        foreach (array_keys(self::FILE_FOLDERS) as $key) {
            $rules[$key] = ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:4096'];
        }

        foreach (['hero_primary_link', 'hero_secondary_link', 'facebook', 'instagram', 'whatsapp', 'youtube'] as $key) {
            $rules[$key] = ['nullable', 'string', 'max:500', function ($attribute, $value, $fail) {
                if ($value !== null && $value !== '' && ! Html::safeUrl((string) $value)) {
                    $fail('Use an internal path or an http(s), mailto: or tel: link.');
                }
            }];
        }

        $request->validate($rules);

        foreach (self::KEYS as $key) {
            if (array_key_exists($key, self::FILE_FOLDERS)) {
                // An empty file input must never clear an existing image.
                if ($request->hasFile($key) && $request->file($key)->isValid()) {
                    $path = Media::store($request->file($key), self::FILE_FOLDERS[$key]);
                    if ($path) {
                        Setting::set($key, $path);
                    }
                }

                continue;
            }

            if ($request->exists($key)) {
                Setting::set($key, mb_substr((string) $request->input($key), 0, 5000));
            }
        }

        return back()->with('success', 'Website settings saved.');
    }
}

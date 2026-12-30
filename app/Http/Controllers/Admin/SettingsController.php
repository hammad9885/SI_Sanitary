<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\Html;
use App\Support\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    /** Every editable key in the admin settings screen. */
    public const KEYS = [
        'site_name', 'logo_text', 'logo_image', 'tagline',
        'header_topbar_show', 'header_sticky', 'header_border', 'header_link_border',
        'header_search_show', 'header_account_show', 'header_cart_show',
        'hero_badge', 'hero_title', 'hero_subtitle', 'hero_description',
        'hero_primary_text', 'hero_primary_link', 'hero_secondary_text',
        'hero_secondary_link', 'hero_image',
        'about_title', 'about_text', 'about_image',
        'footer_shop_heading', 'footer_all_products_label',
        'footer_information_heading', 'footer_contact_link_label',
        'footer_get_in_touch_heading', 'footer_copyright_text', 'footer_note',
        'footer_link_border', 'footer_bottom_border',
        'contact_email', 'contact_phone', 'contact_address', 'business_hours',
        'footer_about', 'facebook', 'instagram', 'whatsapp', 'youtube',
        'facebook_icon', 'instagram_icon', 'whatsapp_icon', 'youtube_icon',
        'whatsapp_float_show',
        'currency', 'free_shipping_threshold', 'shipping_fee',
    ];

    /** Settings rendered as Yes/No switches in the admin dashboard. */
    public const TOGGLE_KEYS = [
        'header_topbar_show', 'header_sticky', 'header_border', 'header_link_border',
        'header_search_show', 'header_account_show', 'header_cart_show',
        'footer_link_border', 'footer_bottom_border', 'whatsapp_float_show',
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
            // Only validate as an image when a new file is uploaded; an
            // untouched field carries the existing stored path instead.
            if ($request->hasFile($key)) {
                $rules[$key] = ['image', 'mimes:png,jpg,jpeg,webp', 'max:4096'];
            }
        }

        foreach (['hero_primary_link', 'hero_secondary_link', 'facebook', 'instagram', 'whatsapp', 'youtube'] as $key) {
            $rules[$key] = ['nullable', 'string', 'max:500', function ($attribute, $value, $fail) {
                if ($value !== null && $value !== '' && ! Html::safeUrl((string) $value)) {
                    $fail('Use an internal path or an http(s), mailto: or tel: link.');
                }
            }];
        }

        foreach (['facebook_icon', 'instagram_icon', 'whatsapp_icon', 'youtube_icon'] as $key) {
            $rules[$key] = [
                'nullable',
                'string',
                Rule::in(['instagram', 'facebook', 'whatsapp', 'youtube', 'x', 'tiktok', 'linkedin', 'pinterest', 'mail', 'phone']),
            ];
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

            if (in_array($key, self::TOGGLE_KEYS, true)) {
                if ($request->exists($key)) {
                    Setting::set($key, $request->boolean($key) ? '1' : '0');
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

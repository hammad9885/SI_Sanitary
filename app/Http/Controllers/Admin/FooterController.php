<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\Html;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FooterController extends Controller
{
    public const KEYS = [
        'footer_shop_heading', 'footer_all_products_label',
        'footer_information_heading', 'footer_contact_link_label',
        'footer_get_in_touch_heading', 'footer_copyright_text', 'footer_note',
        'footer_link_border', 'footer_bottom_border',
        'footer_about', 'contact_address', 'contact_phone', 'contact_email', 'business_hours',
        'facebook', 'instagram', 'whatsapp', 'youtube',
        'facebook_icon', 'instagram_icon', 'whatsapp_icon', 'youtube_icon',
        'whatsapp_float_show',
    ];

    public const TOGGLE_KEYS = [
        'footer_link_border', 'footer_bottom_border', 'whatsapp_float_show',
    ];

    public function edit(): Response
    {
        return Inertia::render('admin/Footer', [
            'settings' => Setting::allValues(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [];

        foreach (['facebook', 'instagram', 'whatsapp', 'youtube'] as $key) {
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

        return back()->with('success', 'Footer settings saved.');
    }
}

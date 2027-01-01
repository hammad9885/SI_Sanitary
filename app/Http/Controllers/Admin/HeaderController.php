<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HeaderController extends Controller
{
    public const KEYS = [
        'site_name', 'logo_text', 'logo_image', 'tagline',
        'header_topbar_show', 'header_sticky', 'header_border', 'header_link_border',
        'header_search_show', 'header_account_show', 'header_cart_show',
    ];

    public const TOGGLE_KEYS = [
        'header_topbar_show', 'header_sticky', 'header_border', 'header_link_border',
        'header_search_show', 'header_account_show', 'header_cart_show',
    ];

    public const FILE_FOLDERS = [
        'logo_image' => 'settings',
    ];

    public function edit(): Response
    {
        return Inertia::render('admin/Header', [
            'settings' => Setting::allValues(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [];
        foreach (array_keys(self::FILE_FOLDERS) as $key) {
            if ($request->hasFile($key)) {
                $rules[$key] = ['image', 'mimes:png,jpg,jpeg,webp', 'max:4096'];
            }
        }

        $request->validate($rules);

        foreach (self::KEYS as $key) {
            if (array_key_exists($key, self::FILE_FOLDERS)) {
                if ($request->hasFile($key) && $request->file($key)->isValid()) {
                    $path = Media::store($request->file($key), self::FILE_FOLDERS[$key]);
                    if ($path) {
                        Setting::set($key, $path);
                    }
                }
                continue;
            }

            if (in_array($key, self::TOGGLE_KEYS, true)) {
                Setting::set($key, $request->boolean($key) ? '1' : '0');
                continue;
            }

            if ($request->exists($key)) {
                Setting::set($key, mb_substr((string) $request->input($key), 0, 5000));
            }
        }

        return back()->with('success', 'Header settings saved.');
    }
}

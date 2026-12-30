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

class HomePageController extends Controller
{
    /** Every home page key managed by the dedicated Home Page editor. */
    public const KEYS = [
        // Hero fallback (active sliders override this)
        'hero_badge', 'hero_title', 'hero_subtitle', 'hero_description',
        'hero_primary_text', 'hero_primary_link',
        'hero_secondary_text', 'hero_secondary_link', 'hero_image',

        // Stats strip
        'home_stats_show',
        'home_stat_1_number', 'home_stat_1_title', 'home_stat_1_text',
        'home_stat_2_number', 'home_stat_2_title', 'home_stat_2_text',
        'home_stat_3_number', 'home_stat_3_title', 'home_stat_3_text',
        'home_stat_4_number', 'home_stat_4_title', 'home_stat_4_text',

        // Collections
        'home_collections_show',
        'home_collections_eyebrow', 'home_collections_title', 'home_collections_description',
        'home_collections_button_text', 'home_collections_button_link',

        // Featured products
        'home_featured_show',
        'home_featured_eyebrow', 'home_featured_title', 'home_featured_description',
        'home_featured_link_text', 'home_featured_link',

        // Philosophy / about
        'home_about_show', 'about_image',
        'home_about_badge_number', 'home_about_badge_text', 'home_about_eyebrow',
        'about_title', 'about_text',
        'home_about_feature_1_title', 'home_about_feature_1_text',
        'home_about_feature_2_title', 'home_about_feature_2_text',
        'home_about_feature_3_title', 'home_about_feature_3_text',
        'home_about_feature_4_title', 'home_about_feature_4_text',
        'home_about_button_text', 'home_about_button_link',

        // New arrivals
        'home_latest_show',
        'home_latest_eyebrow', 'home_latest_title',
        'home_latest_link_text', 'home_latest_link',

        // Bottom call to action
        'home_cta_show',
        'home_cta_eyebrow', 'home_cta_title',
        'home_cta_button_text', 'home_cta_button_link',
    ];

    public const TOGGLE_KEYS = [
        'home_stats_show', 'home_collections_show', 'home_featured_show',
        'home_about_show', 'home_latest_show', 'home_cta_show',
    ];

    public const FILE_FOLDERS = [
        'hero_image' => 'settings',
        'about_image' => 'settings',
    ];

    public const LINK_KEYS = [
        'hero_primary_link', 'hero_secondary_link',
        'home_collections_button_link', 'home_featured_link',
        'home_about_button_link', 'home_latest_link', 'home_cta_button_link',
    ];

    public function edit(): Response
    {
        return Inertia::render('admin/HomePage', [
            'settings' => Setting::allValues(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [];

        foreach (array_keys(self::FILE_FOLDERS) as $key) {
            // Only validate as an image when a new file is uploaded. An
            // untouched field carries the existing stored path instead.
            if ($request->hasFile($key)) {
                $rules[$key] = ['image', 'mimes:png,jpg,jpeg,webp', 'max:4096'];
            }
        }

        foreach (self::LINK_KEYS as $key) {
            $rules[$key] = ['nullable', 'string', 'max:500', function ($attribute, $value, $fail) {
                if ($value !== null && $value !== '' && ! Html::safeUrl((string) $value)) {
                    $fail('Use an internal path or an http(s), mailto: or tel: link.');
                }
            }];
        }

        foreach (self::KEYS as $key) {
            if (! isset($rules[$key])) {
                $rules[$key] = ['nullable', 'string'];
            }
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

        return back()->with('success', 'Home page content saved.');
    }
}

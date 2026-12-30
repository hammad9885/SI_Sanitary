<?php

use App\Models\Setting;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // Defaults mirror the original hard-coded home page content, so the
        // storefront looks identical until an administrator edits anything.
        $defaults = [
            // Trust / stats strip
            'home_stats_show' => '1',
            'home_stat_1_number' => '01',
            'home_stat_1_title' => 'Monochrome design',
            'home_stat_1_text' => 'Timeless black & white palette',
            'home_stat_2_number' => '02',
            'home_stat_2_title' => 'Solid materials',
            'home_stat_2_text' => 'Brass, ceramic and refined finishes',
            'home_stat_3_number' => '03',
            'home_stat_3_title' => 'Water conscious',
            'home_stat_3_text' => 'Efficient flow, less waste',
            'home_stat_4_number' => '04',
            'home_stat_4_title' => 'Nationwide delivery',
            'home_stat_4_text' => 'Across Pakistan, door to door',

            // Collections
            'home_collections_show' => '1',
            'home_collections_eyebrow' => 'Collections',
            'home_collections_title' => 'Find your fit.',
            'home_collections_description' => 'Considered pieces for every corner of the bathroom.',
            'home_collections_button_text' => 'View all products',
            'home_collections_button_link' => '/shop',

            // Featured products
            'home_featured_show' => '1',
            'home_featured_eyebrow' => 'Selected pieces',
            'home_featured_title' => 'Made to be noticed.',
            'home_featured_description' => 'A small edit of our most loved forms.',
            'home_featured_link_text' => 'Shop the collection',
            'home_featured_link' => '/shop',

            // Philosophy / about
            'home_about_show' => '1',
            'home_about_badge_number' => '10+',
            'home_about_badge_text' => 'Years of craft',
            'home_about_eyebrow' => 'Our philosophy',
            'home_about_feature_1_title' => 'Design',
            'home_about_feature_1_text' => 'Honest geometry, no ornament for ornament’s sake.',
            'home_about_feature_2_title' => 'Quality',
            'home_about_feature_2_text' => 'Materials chosen for a long, useful life.',
            'home_about_feature_3_title' => 'Service',
            'home_about_feature_3_text' => 'A real team, one call away.',
            'home_about_feature_4_title' => 'Value',
            'home_about_feature_4_text' => 'Direct to you, without showroom markups.',
            'home_about_button_text' => 'Read our story',
            'home_about_button_link' => '/pages/about',

            // New arrivals
            'home_latest_show' => '1',
            'home_latest_eyebrow' => 'Just landed',
            'home_latest_title' => 'New arrivals.',
            'home_latest_link_text' => 'See everything',
            'home_latest_link' => '/shop?sort=newest',

            // Bottom call to action
            'home_cta_show' => '1',
            'home_cta_eyebrow' => 'Need a hand?',
            'home_cta_title' => 'Let’s find the right pieces for your space.',
            'home_cta_button_text' => 'Talk to our team',
            'home_cta_button_link' => '/contact',
        ];

        foreach ($defaults as $key => $value) {
            if (! Setting::query()->where('key', $key)->exists()) {
                Setting::set($key, $value);
            }
        }
    }

    public function down(): void
    {
        // Home content keys are retained to avoid losing administrator edits.
    }
};

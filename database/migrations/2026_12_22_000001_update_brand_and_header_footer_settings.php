<?php

use App\Models\Setting;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Replace the previous brand text with the dynamic default brand.
        foreach ([
            ['settings', 'value'],
            ['navigation_items', 'label'],
            ['pages', 'title'],
            ['pages', 'body'],
            ['pages', 'meta_description'],
        ] as [$table, $column]) {
            DB::table($table)
                ->where($column, 'like', '%AQUAFORM%')
                ->update([$column => DB::raw("REPLACE({$column}, 'AQUAFORM', 'SIRFAN TRADERS')")]);
        }

        DB::table('settings')
            ->where('value', 'like', '%@aquaform.pk%')
            ->update(['value' => DB::raw("REPLACE(value, 'hello@aquaform.pk', 'hello@sirfantraders.pk')")]);

        DB::table('pages')
            ->where('body', 'like', '%@aquaform.pk%')
            ->update(['body' => DB::raw("REPLACE(body, 'hello@aquaform.pk', 'hello@sirfantraders.pk')")]);

        // Header and footer controls for the admin dashboard. Existing values are never overwritten.
        $defaults = [
            'header_topbar_show' => '1',
            'header_sticky' => '1',
            'header_border' => '1',
            'header_link_border' => '1',
            'header_search_show' => '1',
            'header_account_show' => '1',
            'header_cart_show' => '1',
            'footer_shop_heading' => 'Shop',
            'footer_all_products_label' => 'All products',
            'footer_information_heading' => 'Information',
            'footer_contact_link_label' => 'Contact',
            'footer_get_in_touch_heading' => 'Get in touch',
            'footer_copyright_text' => 'All rights reserved.',
            'footer_note' => 'Designed in black & white. Built for everyday rituals.',
            'footer_link_border' => '0',
            'footer_bottom_border' => '1',
            'social_link_border' => '1',
        ];

        foreach ($defaults as $key => $value) {
            if (! DB::table('settings')->where('key', $key)->exists()) {
                Setting::set($key, $value);
            }
        }
    }

    public function down(): void
    {
        //
    }
};

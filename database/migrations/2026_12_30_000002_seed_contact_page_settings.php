<?php

use App\Models\Setting;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // Defaults mirror the original hard-coded Contact page content, so the
        // page looks identical until an administrator edits anything.
        $defaults = [
            // Page heading
            'contact_page_eyebrow' => 'Say hello',
            'contact_page_title' => 'Let’s talk.',
            'contact_page_intro' => 'Questions about a product, an order or a custom requirement — our team is here to help.',

            // Information block labels (values reuse contact_address/phone/email/business_hours)
            'contact_visit_label' => 'Visit us',
            'contact_call_label' => 'Call',
            'contact_email_label' => 'Email',
            'contact_hours_label' => 'Hours',

            // Form feedback
            'contact_success_message' => 'Thank you — your message has been received.',

            // Map
            'contact_map_show' => '1',
            'contact_map_heading' => 'Find us on the map',
            'contact_map_embed' => '',
            'contact_map_link' => '',
            'contact_map_link_text' => 'Open in Google Maps',
        ];

        foreach ($defaults as $key => $value) {
            if (! Setting::query()->where('key', $key)->exists()) {
                Setting::set($key, $value);
            }
        }
    }

    public function down(): void
    {
        // Contact content keys are retained to avoid losing administrator edits.
    }
};

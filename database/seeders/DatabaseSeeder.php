<?php

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Category;
use App\Models\Customer;
use App\Models\NavigationItem;
use App\Models\Page;
use App\Models\Product;
use App\Models\Setting;
use App\Models\Slider;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        Admin::updateOrCreate(
            ['email' => 'admin@aquaform.pk'],
            ['name' => 'Site Admin', 'password' => Hash::make('admin12345')],
        );

        Customer::updateOrCreate(
            ['email' => 'customer@aquaform.pk'],
            ['name' => 'Studio Customer', 'phone' => '+92 300 1112233', 'password' => Hash::make('customer12345')],
        );

        $settings = [
            'site_name' => 'SIRFAN TRADERS',
            'logo_text' => 'SIRFAN TRADERS',
            'tagline' => 'Sanitary ware & bathroom fittings',
            'header_topbar_show' => '1',
            'header_sticky' => '1',
            'header_border' => '1',
            'header_link_border' => '1',
            'header_search_show' => '1',
            'header_account_show' => '1',
            'header_cart_show' => '1',
            'hero_badge' => 'MODERN BATHROOM COLLECTION',
            'hero_title' => 'Quiet luxury for every bathroom.',
            'hero_subtitle' => 'Sanitary ware',
            'hero_description' => 'Precision-crafted toilets, basins, faucets and fittings designed in black and white for spaces that breathe.',
            'hero_primary_text' => 'Explore collection',
            'hero_primary_link' => '/shop',
            'hero_secondary_text' => 'Our story',
            'hero_secondary_link' => '/pages/about',
            'hero_image' => '/images/hero.svg',
            'about_title' => 'Built for the way you live.',
            'about_text' => 'From the first sketch to the final polish, every SIRFAN TRADERS piece is made with uncompromising attention to detail. We believe a bathroom should feel calm, functional and quietly beautiful — every single day.',
            'about_image' => '/images/products/basin.svg',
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
            'contact_email' => 'hello@sirfantraders.pk',
            'contact_phone' => '+92 300 1234567',
            'contact_address' => '42 Design Street, Lahore, Pakistan',
            'business_hours' => 'Mon – Sat, 9:00 AM – 7:00 PM',
            'footer_about' => 'Contemporary sanitary ware and bathroom fittings, made to last and made to be seen.',
            'facebook' => 'https://facebook.com',
            'instagram' => 'https://instagram.com',
            'whatsapp' => 'https://wa.me/923001234567',
            'youtube' => 'https://youtube.com',
            'currency' => 'PKR',
            'free_shipping_threshold' => '25000',
            'shipping_fee' => '350',
        ];

        foreach ($settings as $key => $value) {
            Setting::set($key, $value);
        }

        $categories = [
            ['Toilets', 'toilets', 'Water-efficient toilets in sculptural silhouettes.', 'toilet'],
            ['Basins', 'basins', 'Counter, wall and pedestal basins for every space.', 'basin'],
            ['Faucets', 'faucets', 'Solid brass taps and mixers with a precise finish.', 'faucet'],
            ['Showers', 'showers', 'Rain, handheld and thermostatic shower systems.', 'shower'],
            ['Bathtubs', 'bathtubs', 'Freestanding and built-in baths for slow mornings.', 'bathtub'],
            ['Mirrors', 'mirrors', 'Lighted and framed mirrors with clean lines.', 'mirror'],
            ['Tiles', 'tiles', 'Surface stories in monochrome texture and tone.', 'tile'],
            ['Accessories', 'accessories', 'The small details that complete the room.', 'accessories'],
        ];

        $categoryIds = [];
        foreach ($categories as $index => [$name, $slug, $description, $image]) {
            $category = Category::updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $name,
                    'description' => $description,
                    'image' => "/images/products/{$image}.svg",
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ],
            );
            $categoryIds[$slug] = $category->id;
        }

        $products = [
            ['Mono One-Piece Toilet', 'toilets', 68500, 79000, 'toilet', 'A seamless one-piece silhouette with a powerful dual-flush system.', 'Dual-flush 3/4.5L', 'Soft-close seat', 'Glazed ceramic'],
            ['Arc Wall-Hung Toilet', 'toilets', 54900, null, 'toilet', 'A floating form that keeps the floor clear and the look light.', 'Wall-hung design', 'Dual-flush', 'Concealed fixing'],
            ['Nera Close-Coupled Toilet', 'toilets', 42500, 49000, 'toilet', 'A compact classic with rounded edges and an efficient flush.', 'Close-coupled', 'Soft-close seat', 'Easy-clean glaze'],
            ['Studio Vessel Basin', 'basins', 38500, null, 'basin', 'A sculptural countertop basin that turns washing into a ritual.', 'Vessel design', 'Matte white', '450mm diameter'],
            ['Linea Undermount Basin', 'basins', 29500, 34500, 'basin', 'Clean, concealed and made for a seamless counter.', 'Undermount', 'Ceramic', 'Rectangular'],
            ['Slim Pedestal Basin', 'basins', 24500, null, 'basin', 'Space-smart pedestal design with generous bowl depth.', 'Pedestal', 'Wall-friendly', '600mm width'],
            ['Axis Kitchen Mixer', 'faucets', 32500, 38900, 'faucet', 'A tall swan-neck mixer with a smooth, precise handle.', 'Solid brass', 'Swivel spout', 'Matte black finish'],
            ['Frame Basin Mixer', 'faucets', 21900, null, 'faucet', 'Minimal single-lever control with a balanced water flow.', 'Single lever', 'Brass body', 'Chrome finish'],
            ['Grid Shower Set', 'showers', 56900, 64900, 'shower', 'A complete rain and handheld system in one clean frame.', 'Rain head', 'Hand shower', 'Thermostatic mixer'],
            ['Rainfall Shower Head', 'showers', 18900, null, 'shower', 'Wide, gentle coverage with a soft silicone jet face.', '200mm head', 'Easy-clean jets', 'Chrome finish'],
            ['Oval Freestanding Bath', 'bathtubs', 168000, null, 'bathtub', 'A freestanding bath sculpted for long, unhurried evenings.', '1600mm length', 'Acrylic shell', 'Freestanding'],
            ['Compact Built-in Bath', 'bathtubs', 92000, 110000, 'bathtub', 'A practical built-in bath with a generous interior.', '1500mm length', 'Built-in', 'Reinforced base'],
            ['Halo LED Mirror', 'mirrors', 44500, null, 'mirror', 'Crisp, even light framed by a slim monochrome border.', 'LED lighting', 'Anti-fog', 'Wall mounted'],
            ['Round Framed Mirror', 'mirrors', 26500, 31000, 'mirror', 'A simple round mirror with a thin black frame.', 'Powder-coated frame', 'Clear glass', '600mm diameter'],
            ['Stone Matte Tile', 'tiles', 8900, null, 'tile', 'A tactile porcelain tile with a soft stone-like finish.', 'Porcelain', 'Matte finish', '600x600mm'],
            ['Towel Rail Minimal', 'accessories', 12900, null, 'towel', 'A slim wall-mounted rail with a quiet, architectural profile.', 'Brushed steel', 'Wall mounted', '600mm width'],
        ];

        foreach ($products as $index => $product) {
            [$name, $categorySlug, $price, $compare, $image, $description, $spec1, $spec2, $spec3] = $product;
            Product::updateOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'category_id' => $categoryIds[$categorySlug],
                    'name' => $name,
                    'short_description' => $description,
                    'description' => '<p>'.$description.'</p><p>Designed for modern interiors, this piece pairs dependable everyday performance with a restrained black and white aesthetic. Built from carefully selected materials and finished by hand for a clean, lasting result.</p>',
                    'price' => $price,
                    'compare_price' => $compare,
                    'sku' => 'AF-'.strtoupper(substr($categorySlug, 0, 3)).'-'.(1001 + $index),
                    'stock' => 12 + ($index * 3),
                    'image' => "/images/products/{$image}.svg",
                    'gallery' => ["/images/products/{$image}.svg", '/images/hero.svg'],
                    'specs' => ['Feature 1' => $spec1, 'Feature 2' => $spec2, 'Feature 3' => $spec3],
                    'is_featured' => $index < 8,
                    'is_active' => true,
                    'sort_order' => $index + 1,
                ],
            );
        }

        $sliders = [
            ['Form follows feeling.', 'THE MONOCHROME EDIT', 'Considered shapes, honest materials and a palette that never dates. Discover bathroom pieces made to live with.', 'Shop collection', '/shop', '/images/hero.svg'],
            ['Less noise. More calm.', 'BATHROOM ARCHITECTURE', 'Clean lines and quiet surfaces turn the everyday routine into a moment of stillness.', 'View basins', '/category/basins', '/images/products/basin.svg'],
            ['Details make the room.', 'FINISHING TOUCHES', 'From the first drop of water to the last glance — fittings designed down to the millimetre.', 'Explore faucets', '/category/faucets', '/images/products/faucet.svg'],
        ];

        foreach ($sliders as $index => [$title, $subtitle, $description, $cta, $link, $image]) {
            Slider::updateOrCreate(
                ['title' => $title],
                [
                    'subtitle' => $subtitle,
                    'description' => $description,
                    'image' => $image,
                    'cta_text' => $cta,
                    'cta_link' => $link,
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ],
            );
        }

        $nav = [
            ['Home', '/', null, 1],
            ['Shop', '/shop', null, 2],
            ['All Products', '/shop', 2, 1],
            ['Toilets', '/category/toilets', 2, 2],
            ['Basins', '/category/basins', 2, 3],
            ['Faucets', '/category/faucets', 2, 4],
            ['Showers', '/category/showers', 2, 5],
            ['Bathtubs', '/category/bathtubs', 2, 6],
            ['Mirrors', '/category/mirrors', 2, 7],
            ['Tiles & Accessories', '/category/tiles', 2, 8],
            ['About', '/pages/about', null, 3],
            ['Our Story', '/pages/about', 3, 1],
            ['Why SIRFAN TRADERS', '/pages/why-us', 3, 2],
            ['Contact', '/contact', null, 4],
            ['Support', '#', null, 5],
            ['Shipping & Returns', '/pages/shipping', 5, 1],
            ['FAQs', '/pages/faq', 5, 2],
            ['Privacy Policy', '/pages/privacy', 5, 3],
        ];

        // Map temporary parent numbers to real ids after parents are created.
        $ids = [];
        foreach ($nav as [$label, $href, $parent, $order]) {
            $item = NavigationItem::updateOrCreate(
                ['label' => $label, 'href' => $href],
                ['href' => $href, 'sort_order' => $order, 'is_active' => true],
            );
            $ids[$label] = $item->id;
        }
        foreach ($nav as [$label, $href, $parent, $order]) {
            if ($parent !== null) {
                NavigationItem::query()
                    ->where('label', $label)
                    ->where('parent_id', null)
                    ->update([
                        'parent_id' => $ids[$parent === 2 ? 'Shop' : ($parent === 3 ? 'About' : 'Support')],
                        'sort_order' => $order,
                    ]);
            }
        }

        $pages = [
            ['Our Story', 'about', '<h2>Design with a purpose</h2><p>SIRFAN TRADERS began with a simple question: why should the most-used room in a home feel like an afterthought? We set out to make bathroom pieces that feel considered, durable and quietly beautiful.</p><p>Our design language is deliberately restrained — clean geometry, honest materials and a black and white palette that works with everything around it.</p><h2>Made to last</h2><p>Every product is tested for daily use, water efficiency and finish durability. We work with trusted workshops and keep our range focused so each piece gets the attention it deserves.</p>'],
            ['Why SIRFAN TRADERS', 'why-us', '<h2>Why choose SIRFAN TRADERS</h2><ul><li><strong>Thoughtful design:</strong> Shapes that work in real bathrooms, not just showrooms.</li><li><strong>Quality materials:</strong> Solid brass, refined ceramics and durable finishes.</li><li><strong>Water conscious:</strong> Efficient_flush systems and measured flow rates.</li><li><strong>Honest pricing:</strong> Direct-to-customer value without the showroom markup.</li></ul>'],
            ['Shipping & Returns', 'shipping', '<h2>Shipping</h2><p>Orders are dispatched within 1–2 working days. Delivery across Pakistan usually takes 3–6 working days. Free shipping on orders above PKR 25,000.</p><h2>Returns</h2><p>Unused items in original packaging may be returned within 14 days of delivery. Please contact our team with your order number to arrange a return.</p>'],
            ['Frequently Asked Questions', 'faq', '<h2>Do you deliver nationwide?</h2><p>Yes, we ship across Pakistan. Delivery times vary by city.</p><h2>Are the products covered by warranty?</h2><p>Yes. Ceramic bodies carry a 5-year warranty and fittings carry a 2-year finish warranty.</p><h2>Can I see the products in person?</h2><p>Contact us to arrange a visit to our Lahore studio by appointment.</p>'],
            ['Privacy Policy', 'privacy', '<h2>Privacy</h2><p>We collect only the information needed to process your order and respond to your questions. Your details are never sold or shared for marketing.</p><p>For questions about your data, email <strong>hello@sirfantraders.pk</strong>.</p>'],
        ];

        foreach ($pages as $index => [$title, $slug, $body]) {
            Page::updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => $title,
                    'body' => str_replace('Efficient_flush', 'Efficient flush', $body),
                    'is_active' => true,
                    'show_in_footer' => true,
                    'sort_order' => $index + 1,
                ],
            );
        }
    }
}

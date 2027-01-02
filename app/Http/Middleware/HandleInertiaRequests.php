<?php

namespace App\Http\Middleware;

use App\Http\Controllers\CartController;
use App\Models\Cart;
use App\Models\Category;
use App\Models\NavigationItem;
use App\Models\Page;
use App\Models\Setting;
use App\Support\StoreNotifications;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /** The root template that's loaded on the first page visit. */
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /** @return array<string, mixed> */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => Setting::get('site_name', config('app.name', 'Laravel')),
            'site' => function () {
                $values = Setting::allValues();
                $whatsappUrl = StoreNotifications::whatsappUrl();
                if ($whatsappUrl !== '') {
                    $values['whatsapp'] = $whatsappUrl;
                }

                return $values;
            },
            'navigation' => fn () => NavigationItem::tree(),
            'categories' => fn () => Category::active()->ordered()->get(),
            'footerPages' => fn () => Page::where('is_active', true)
                ->where('show_in_footer', true)
                ->orderBy('sort_order')
                ->get(['id', 'title', 'slug']),
            'cart' => fn () => CartController::payload(Cart::forCurrentRequest()),
            'flash' => fn () => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'status' => $request->session()->get('status'),
            ],
            // Admin identity is only ever shared inside the hidden admin area,
            // and always comes from the dedicated `admin` guard / admins table.
            'auth' => fn () => [
                'user' => $request->is('AuthAdmin', 'AuthAdmin/*')
                    ? Auth::guard('admin')->user()?->only(['id', 'name', 'email'])
                    : null,
            ],
            'customer' => fn () => Auth::guard('customer')->user()?->only(['id', 'name', 'email', 'phone']),
        ];
    }
}

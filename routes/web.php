<?php

use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\Customer\AccountController as CustomerAccountController;
use App\Http\Controllers\Customer\AuthController as CustomerAuthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\ContactPageController as AdminContactPageController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\FooterController as AdminFooterController;
use App\Http\Controllers\Admin\HeaderController as AdminHeaderController;
use App\Http\Controllers\Admin\HomePageController as AdminHomePageController;
use App\Http\Controllers\Admin\InquiryController;
use App\Http\Controllers\Admin\NavigationController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\PageController as AdminPageController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\ProfileController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\SliderController;
use App\Http\Controllers\Admin\WhatsAppController as AdminWhatsAppController;
use Illuminate\Support\Facades\Route;

/* ------------------------------ Storefront ------------------------------ */

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/shop', [ShopController::class, 'index'])->name('shop');
Route::get('/category/{slug}', [ShopController::class, 'category'])->name('category');
Route::get('/product/{slug}', [ProductController::class, 'show'])->name('product');
Route::get('/pages/{slug}', [PageController::class, 'show'])->name('page');
Route::get('/contact', [ContactController::class, 'show'])->name('contact');
Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:10,1')->name('contact.store');

Route::get('/cart', [CartController::class, 'index'])->name('cart');
Route::post('/cart/items', [CartController::class, 'store'])->name('cart.items.store');
Route::patch('/cart/items/{cartItem}', [CartController::class, 'update'])->name('cart.items.update');
Route::delete('/cart/items/{cartItem}', [CartController::class, 'destroy'])->name('cart.items.destroy');

Route::get('/checkout', [CheckoutController::class, 'create'])->name('checkout');
Route::post('/checkout', [CheckoutController::class, 'store'])->middleware('throttle:10,1')->name('checkout.store');
Route::get('/order/{number}/success', [CheckoutController::class, 'success'])->name('order.success');

/* -------------------------- Customer accounts ---------------------------- */

Route::get('/login', [CustomerAuthController::class, 'showLogin'])->name('customer.login');
Route::post('/login', [CustomerAuthController::class, 'login'])->middleware(['throttle:6,1', 'throttle:auth-account'])->name('customer.login.submit');
Route::get('/register', [CustomerAuthController::class, 'showRegister'])->name('customer.register');
Route::post('/register', [CustomerAuthController::class, 'register'])->middleware(['throttle:6,1', 'throttle:auth-account'])->name('customer.register.submit');
Route::post('/logout', [CustomerAuthController::class, 'logout'])->name('customer.logout');

Route::get('/forgot-password', [CustomerAuthController::class, 'showForgotPassword'])->name('customer.password.request');
Route::post('/forgot-password', [CustomerAuthController::class, 'sendResetLink'])->middleware(['throttle:3,1', 'throttle:auth-account'])->name('customer.password.email');
// Laravel's password-reset notification resolves the default "password.reset" name.
Route::get('/reset-password/{token}', [CustomerAuthController::class, 'showResetPassword'])->name('password.reset');
Route::post('/reset-password', [CustomerAuthController::class, 'resetPassword'])->middleware(['throttle:6,1', 'throttle:auth-account'])->name('customer.password.update');

Route::middleware(['customer.auth', 'password.check:customer'])->group(function () {
    Route::get('/account', [CustomerAccountController::class, 'index'])->name('customer.account');
    Route::put('/account', [CustomerAccountController::class, 'update'])->name('customer.account.update');
});

/* --------------------------- Hidden admin area --------------------------- */

Route::prefix('AuthAdmin')->name('admin.')->group(function () {
    Route::get('/', fn () => redirect()->route('admin.login'));
    Route::get('/Login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/Login', [AuthController::class, 'login'])->middleware(['throttle:6,1', 'throttle:auth-account'])->name('login.submit');
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::middleware(['auth:admin', 'password.check:admin'])->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

        Route::get('/header', [AdminHeaderController::class, 'edit'])->name('header.edit');
        Route::put('/header', [AdminHeaderController::class, 'update'])->name('header.update');
        Route::get('/footer', [AdminFooterController::class, 'edit'])->name('footer.edit');
        Route::put('/footer', [AdminFooterController::class, 'update'])->name('footer.update');

        Route::get('/home', [AdminHomePageController::class, 'edit'])->name('home.edit');
        Route::put('/home', [AdminHomePageController::class, 'update'])->name('home.update');

        Route::get('/contact-page', [AdminContactPageController::class, 'edit'])->name('contact-page.edit');
        Route::put('/contact-page', [AdminContactPageController::class, 'update'])->name('contact-page.update');

        Route::prefix('navigation')->name('navigation.')->group(function () {
            Route::get('/', [NavigationController::class, 'index'])->name('index');
            Route::post('/', [NavigationController::class, 'store'])->name('store');
            Route::post('/reorder/{navigation}', [NavigationController::class, 'reorder'])->name('reorder');
            Route::put('/{navigation}', [NavigationController::class, 'update'])->name('update');
            Route::delete('/{navigation}', [NavigationController::class, 'destroy'])->name('destroy');
        });

        Route::prefix('categories')->name('categories.')->group(function () {
            Route::get('/', [CategoryController::class, 'index'])->name('index');
            Route::post('/', [CategoryController::class, 'store'])->name('store');
            Route::put('/{category}', [CategoryController::class, 'update'])->name('update');
            Route::delete('/{category}', [CategoryController::class, 'destroy'])->name('destroy');
        });

        Route::prefix('products')->name('products.')->group(function () {
            Route::get('/', [AdminProductController::class, 'index'])->name('index');
            Route::post('/', [AdminProductController::class, 'store'])->name('store');
            Route::put('/{product}', [AdminProductController::class, 'update'])->name('update');
            Route::delete('/{product}', [AdminProductController::class, 'destroy'])->name('destroy');
        });

        Route::prefix('sliders')->name('sliders.')->group(function () {
            Route::get('/', [SliderController::class, 'index'])->name('index');
            Route::post('/', [SliderController::class, 'store'])->name('store');
            Route::put('/{slider}', [SliderController::class, 'update'])->name('update');
            Route::delete('/{slider}', [SliderController::class, 'destroy'])->name('destroy');
        });

        Route::prefix('pages')->name('pages.')->group(function () {
            Route::get('/', [AdminPageController::class, 'index'])->name('index');
            Route::post('/', [AdminPageController::class, 'store'])->name('store');
            Route::put('/{page}', [AdminPageController::class, 'update'])->name('update');
            Route::delete('/{page}', [AdminPageController::class, 'destroy'])->name('destroy');
        });

        Route::prefix('orders')->name('orders.')->group(function () {
            Route::get('/', [OrderController::class, 'index'])->name('index');
            Route::get('/{order}', [OrderController::class, 'show'])->name('show');
            Route::put('/{order}', [OrderController::class, 'update'])->name('update');
        });

        Route::prefix('inquiries')->name('inquiries.')->group(function () {
            Route::get('/', [InquiryController::class, 'index'])->name('index');
            Route::post('/{inquiry}/read', [InquiryController::class, 'markRead'])->name('read');
            Route::delete('/{inquiry}', [InquiryController::class, 'destroy'])->name('destroy');
        });

        Route::get('/whatsapp', [AdminWhatsAppController::class, 'edit'])->name('get-WhatsApp');
        Route::put('/whatsapp', [AdminWhatsAppController::class, 'update'])->name('put-WhatsApp');
        Route::post('/whatsapp/test', [AdminWhatsAppController::class, 'test'])->name('post-WhatsAppTest');

        // Named get-/put-/post- API endpoints for the WhatsApp notification settings.
        Route::get('/api/get-WhatsApp', [AdminWhatsAppController::class, 'show'])->name('api.get-WhatsApp');
        Route::put('/api/put-WhatsApp', [AdminWhatsAppController::class, 'saveApi'])->name('api.put-WhatsApp');
        Route::post('/api/post-WhatsAppTest', [AdminWhatsAppController::class, 'test'])->name('api.post-WhatsAppTest');

        Route::get('/settings', [SettingsController::class, 'index'])->name('settings.index');
        Route::put('/settings', [SettingsController::class, 'update'])->name('settings.update');

        Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
        Route::put('/profile', [ProfileController::class, 'update'])->name('profile.update');
    });
});

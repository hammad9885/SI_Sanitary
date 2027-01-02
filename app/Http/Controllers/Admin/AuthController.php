<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\SecureAuth;
use App\Support\StoreNotifications;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response|RedirectResponse
    {
        if (Auth::guard('web')->check()) {
            return redirect()->route('admin.dashboard');
        }

        return Inertia::render('admin/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        /** @var \App\Models\User|null $user */
        $user = SecureAuth::attempt($request, 'web');

        if ($user !== null) {
            StoreNotifications::adminLogin($user, $request);

            return redirect()->intended(route('admin.dashboard'));
        }

        return back()->withErrors([
            'email' => 'The provided credentials do not match our records.',
        ])->onlyInput('email');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        // Keep any customer session in the same browser alive; only this guard ends.
        $request->session()->forget('password_hash_web', 'recent_order_number');
        $request->session()->regenerate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }
}

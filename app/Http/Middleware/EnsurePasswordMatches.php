<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Locks a authenticated session to the password that was valid when it began.
 * Changing or resetting a password therefore signs out every older session.
 */
class EnsurePasswordMatches
{
    public function handle(Request $request, Closure $next, string $guard = 'web')
    {
        $user = Auth::guard($guard)->user();

        if (! $user) {
            return $next($request);
        }

        $key = 'password_hash_'.$guard;
        $hash = (string) $user->getAuthPassword();

        if (! $request->session()->has($key)) {
            $request->session()->put($key, $hash);
        } elseif (! hash_equals($request->session()->get($key), $hash)) {
            Auth::guard($guard)->logout();
            $request->session()->regenerateToken();

            return $guard === 'customer'
                ? redirect()->route('customer.login')->with('error', 'Please sign in again with your new password.')
                : redirect()->route('admin.login')->with('error', 'Please sign in again with your new password.');
        }

        return $next($request);
    }
}

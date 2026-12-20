<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;

class CustomerAuthenticate extends Middleware
{
    /** Guests on storefront account pages land on the customer login. */
    protected function redirectTo($request): ?string
    {
        if (! $request->expectsJson()) {
            return route('customer.login');
        }

        return null;
    }
}

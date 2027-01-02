<?php

use App\Http\Middleware\Authenticate;
use App\Http\Middleware\CustomerAuthenticate;
use App\Http\Middleware\EnsurePasswordMatches;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SecureAuthHeaders;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            SecureAuthHeaders::class,
        ]);

        $middleware->alias([
            'auth' => Authenticate::class,
            'customer.auth' => CustomerAuthenticate::using('customer'),
            'password.check' => EnsurePasswordMatches::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();

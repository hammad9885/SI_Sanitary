<?php

namespace App\Support;

use App\Models\Admin;
use App\Models\Customer;
use App\Models\User;
use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use InvalidArgumentException;

/**
 * Hardens the admin and customer login flows without changing their behaviour:
 * - credentials are strictly validated, length-bounded and whitelisted
 * - account lookup uses only Eloquent's parameter-bound where() clause (no raw SQL)
 * - missing accounts still perform a bcrypt check to prevent user enumeration by timing
 * - a successful login regenerates the session id and CSRF token
 */
class SecureAuth
{
    private static ?string $dummyHash = null;

    /** Validation closure that blocks NUL bytes and other control characters. */
    public static function noControlCharacters(): Closure
    {
        return static function (string $attribute, mixed $value, Closure $fail): void {
            if (is_string($value) && preg_match('/[\x00-\x1F\x7F]/', $value) === 1) {
                $fail('The '.$attribute.' contains invalid characters.');
            }
        };
    }

    /** @return array<string, array<int, mixed>> */
    public static function loginRules(): array
    {
        return [
            'email' => ['required', 'string', 'max:150', 'email:rfc', self::noControlCharacters()],
            'password' => ['required', 'string', 'max:500'],
        ];
    }

    /** @return array{email: string, password: string} */
    public static function credentials(Request $request): array
    {
        $validated = $request->validate(self::loginRules());

        return [
            'email' => self::safeEmail($validated['email']),
            'password' => $validated['password'],
        ];
    }

    /** Trim and sanitize an email before it reaches any database query. */
    public static function safeEmail(mixed $value): string
    {
        if (! is_string($value)) {
            return '';
        }

        $email = trim($value);
        if ($email === '' || strlen($email) > 150 || preg_match('/[\x00-\x1F\x7F]/', $email) === 1) {
            return '';
        }

        return $email;
    }

    /**
     * Authenticate against an explicit guard using only bound parameters.
     * Returns the authenticated model, or null on failure.
     */
    public static function attempt(Request $request, string $guard): ?Authenticatable
    {
        $credentials = self::credentials($request);
        $model = match ($guard) {
            'web' => User::class,
            'admin' => Admin::class,
            'customer' => Customer::class,
            default => throw new InvalidArgumentException('Unsupported authentication guard: '.$guard),
        };

        // Fixed table and column; the user-supplied email is bound by Eloquent.
        $exists = $model::query()->where('email', '=', $credentials['email'])->exists();

        if (! $exists) {
            Hash::check($credentials['password'], self::dummyHash());

            return null;
        }

        if (! Auth::guard($guard)->attempt($credentials, $request->boolean('remember'))) {
            return null;
        }

        $request->session()->regenerate();
        $request->session()->regenerateToken();
        // Never carry a previous browser session's order confirmation into a new login.
        $request->session()->forget(['password_hash_'.$guard, 'recent_order_number']);
        self::clearAccountThrottle($request);

        $user = Auth::guard($guard)->user();
        if ($user !== null) {
            $request->session()->put('password_hash_'.$guard, (string) $user->getAuthPassword());
        }

        return $user;
    }

    /** Key used to throttle repeated attempts against one email across IPs. */
    public static function throttleKey(Request $request): string
    {
        $email = strtolower(mb_substr(trim((string) $request->input('email')), 0, 150));

        return 'auth-account:'.sha1($email);
    }

    public static function clearAccountThrottle(Request $request): void
    {
        RateLimiter::clear(self::throttleKey($request));
    }

    private static function dummyHash(): string
    {
        return self::$dummyHash ??= Hash::make('irfantraders-secure-auth-dummy-value-9f3a81');
    }
}

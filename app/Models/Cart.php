<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Auth;

class Cart extends Model
{
    protected $fillable = ['customer_id', 'session_id'];

    public function items(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * Resolve the current cart for the signed-in customer or the guest session.
     */
    public static function forCurrentRequest(bool $create = false): ?self
    {
        $customerId = Auth::guard('customer')->id();
        $sessionId = session()->getId();

        if ($customerId) {
            $cart = static::query()->where('customer_id', $customerId)->first();

            if (! $cart && $sessionId) {
                // Adopt an existing guest cart from this browser session.
                $cart = static::query()
                    ->whereNull('customer_id')
                    ->where('session_id', $sessionId)
                    ->first();

                if ($cart) {
                    $cart->update(['customer_id' => $customerId]);
                }
            }

            if (! $cart && $create) {
                $cart = static::query()->create([
                    'customer_id' => $customerId,
                    'session_id' => $sessionId,
                ]);
            }

            return $cart;
        }

        if (! $sessionId) {
            return null;
        }

        $cart = static::query()
            ->whereNull('customer_id')
            ->where('session_id', $sessionId)
            ->first();

        if (! $cart && $create) {
            $cart = static::query()->create(['session_id' => $sessionId]);
        }

        return $cart;
    }
}

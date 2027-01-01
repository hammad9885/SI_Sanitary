<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Cart', [
            'cart' => $this->payload(Cart::forCurrentRequest()),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:99'],
        ]);

        $product = Product::active()->findOrFail($validated['product_id']);
        $quantity = (int) ($validated['quantity'] ?? 1);
        $cart = Cart::forCurrentRequest(true);

        $item = $cart->items()->where('product_id', $product->id)->first();
        $newQuantity = min(($item?->quantity ?? 0) + $quantity, max($product->stock, 1));

        if ($item) {
            $item->update(['quantity' => $newQuantity]);
        } else {
            $cart->items()->create([
                'product_id' => $product->id,
                'quantity' => min($quantity, max($product->stock, 1)),
            ]);
        }

        return back();
    }

    public function update(Request $request, CartItem $cartItem): RedirectResponse
    {
        $cart = Cart::forCurrentRequest();
        abort_unless($cart && $cartItem->cart_id === $cart->id, 404);

        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ]);

        $product = $cartItem->product()->first();
        $max = max((int) ($product?->stock ?? 1), 1);
        $cartItem->update(['quantity' => min((int) $validated['quantity'], $max)]);

        return back();
    }

    public function destroy(CartItem $cartItem): RedirectResponse
    {
        $cart = Cart::forCurrentRequest();
        abort_unless($cart && $cartItem->cart_id === $cart->id, 404);

        $cartItem->delete();

        return back();
    }

    /** @return array{lines: array<int, array<string, mixed>>, count: int, subtotal: float} */
    public static function payload(?Cart $cart): array
    {
        if (! $cart) {
            return ['lines' => [], 'count' => 0, 'subtotal' => 0.0];
        }

        $cart->loadMissing(['items.product']);

        $lines = $cart->items
            ->filter(fn (CartItem $item) => $item->product && $item->product->is_active)
            ->map(function (CartItem $item) {
                $product = $item->product;

                return [
                    'id' => $item->id,
                    'product_id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'price' => (float) $product->price,
                    'image' => $product->image_url,
                    'stock' => (int) $product->stock,
                    'quantity' => (int) $item->quantity,
                ];
            })
            ->values()
            ->all();

        $subtotal = array_reduce($lines, fn (float $sum, array $line) => $sum + ($line['price'] * $line['quantity']), 0.0);
        $count = array_reduce($lines, fn (int $sum, array $line) => $sum + $line['quantity'], 0);

        return ['lines' => $lines, 'count' => $count, 'subtotal' => $subtotal];
    }
}

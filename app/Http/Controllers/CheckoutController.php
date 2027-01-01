<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function create(): Response
    {
        $cart = Cart::forCurrentRequest();
        $payload = CartController::payload($cart);

        return Inertia::render('Checkout', [
            'cart' => $payload,
            'shippingFee' => (float) Setting::get('shipping_fee', '350'),
            'freeShipping' => (float) Setting::get('free_shipping_threshold', '25000'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['required', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:80'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $cart = Cart::forCurrentRequest();
        abort_unless($cart, 422, 'Your cart is empty.');

        $cart->loadMissing(['items.product']);
        $lines = $cart->items
            ->filter(fn ($item) => $item->product && $item->product->is_active && $item->product->stock > 0)
            ->map(function ($item) {
                $product = $item->product;
                $quantity = min((int) $item->quantity, max((int) $product->stock, 1));

                return [
                    'product' => $product,
                    'quantity' => $quantity,
                ];
            })
            ->values();

        abort_if($lines->isEmpty(), 422, 'Your cart is empty.');

        $subtotal = $lines->sum(fn (array $line) => (float) $line['product']->price * $line['quantity']);
        $freeShipping = (float) Setting::get('free_shipping_threshold', '25000');
        $shipping = $subtotal >= $freeShipping ? 0 : (float) Setting::get('shipping_fee', '350');
        $total = $subtotal + $shipping;

        // Link to the signed-in customer, or to an existing account with this email.
        // Guest orders with an unregistered email stay tied to the placing browser only.
        $customerId = Auth::guard('customer')->id()
            ?? Customer::where('email', $validated['email'])->value('id');

        $order = Order::create([
            'customer_id' => $customerId,
            'order_number' => 'AF-'.strtoupper(bin2hex(random_bytes(16))),
            'customer_name' => $validated['customer_name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'address' => $validated['address'],
            'city' => $validated['city'] ?? null,
            'postal_code' => $validated['postal_code'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'subtotal' => $subtotal,
            'shipping' => $shipping,
            'total' => $total,
            'status' => 'pending',
        ]);

        foreach ($lines as $line) {
            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $line['product']->id,
                'name' => $line['product']->name,
                'price' => $line['product']->price,
                'quantity' => $line['quantity'],
                'image' => $line['product']->image,
            ]);
        }

        // Clear the DB cart after a successful order.
        $cart->items()->delete();
        $cart->delete();

        // Only the browser that placed this order may open its confirmation page.
        $request->session()->put('recent_order_number', $order->order_number);

        return redirect()->route('order.success', $order->order_number);
    }

    public function success(Request $request, string $number): Response
    {
        $order = Order::where('order_number', $number)->firstOrFail();

        $placedHere = $request->session()->get('recent_order_number') === $number;
        $belongsToCustomer = Auth::guard('customer')->check()
            && $order->customer_id !== null
            && $order->customer_id === Auth::guard('customer')->id();

        abort_unless($placedHere || $belongsToCustomer, 404);

        return Inertia::render('OrderSuccess', ['order' => $order->load('items')]);
    }
}

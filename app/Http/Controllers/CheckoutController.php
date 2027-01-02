<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Setting;
use App\Support\StoreNotifications;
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

        // An order belongs only to the signed-in customer who placed it.
        // A guest order stays tied to the placing browser and can never be
        // attached to another customer's account through the checkout email.
        $customerId = Auth::guard('customer')->id();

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

        // Send complete order details to the owner email and WhatsApp number.
        StoreNotifications::orderPlaced($order);

        // Only the browser that placed this order may open its confirmation page.
        $request->session()->put('recent_order_number', $order->order_number);

        return redirect()->route('order.success', $order->order_number);
    }

    public function success(Request $request, string $number): Response
    {
        $order = Order::where('order_number', $number)->firstOrFail();

        $customerId = Auth::guard('customer')->id();
        $belongsToCustomer = $customerId !== null && $order->customer_id === $customerId;
        $placedHereByGuest = $customerId === null
            && $order->customer_id === null
            && $request->session()->get('recent_order_number') === $number;

        abort_unless($belongsToCustomer || $placedHereByGuest, 404);

        return Inertia::render('OrderSuccess', ['order' => $order->load('items')]);
    }
}

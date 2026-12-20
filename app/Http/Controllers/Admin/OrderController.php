<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

    public function index(Request $request): Response
    {
        $status = (string) $request->input('status', '');
        $search = trim((string) $request->input('q', ''));

        $orders = Order::query()
            ->when($status !== '' && in_array($status, self::STATUSES), fn ($q) => $q->where('status', $status))
            ->when($search, fn ($q) => $q->where('order_number', 'like', "%{$search}%")
                ->orWhere('customer_name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%"))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/Orders', [
            'orders' => $orders,
            'statuses' => self::STATUSES,
            'filters' => ['status' => $status, 'q' => $search],
        ]);
    }

    public function show(Order $order): Response
    {
        return Inertia::render('admin/OrderDetail', [
            'order' => $order->load('items'),
            'statuses' => self::STATUSES,
        ]);
    }

    public function update(Request $request, Order $order): RedirectResponse
    {
        $status = $request->validate([
            'status' => ['required', 'in:'.implode(',', self::STATUSES)],
        ])['status'];

        $order->update(['status' => $status]);

        return back()->with('success', 'Order status updated.');
    }
}

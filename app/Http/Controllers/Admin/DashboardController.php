<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Inquiry;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Dashboard', [
            'stats' => [
                'products' => Product::count(),
                'categories' => Category::count(),
                'orders' => Order::count(),
                'revenue' => (float) Order::whereNotIn('status', ['cancelled'])->sum('total'),
                'unread' => Inquiry::where('is_read', false)->count(),
                'pending' => Order::where('status', 'pending')->count(),
            ],
            'recentOrders' => Order::latest()->take(6)->get(['id', 'order_number', 'customer_name', 'total', 'status', 'created_at']),
            'recentInquiries' => Inquiry::latest()->take(4)->get(['id', 'name', 'subject', 'is_read', 'created_at']),
            'lowStock' => Product::where('stock', '<', 10)->orderBy('stock')->take(5)->get(['id', 'name', 'stock']),
            'adminName' => Auth::guard('admin')->user()->name ?? 'Admin',
        ]);
    }
}

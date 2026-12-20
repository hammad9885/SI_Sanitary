<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Slider;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Home', [
            'sliders' => Slider::active()->orderBy('sort_order')->get(),
            'categories' => fn () => Category::active()
                ->ordered()
                ->withCount('products')
                ->get(),
            'featured' => fn () => Product::active()
                ->where('is_featured', true)
                ->with('category')
                ->orderBy('sort_order')
                ->take(8)
                ->get(),
            'latest' => fn () => Product::active()
                ->with('category')
                ->latest()
                ->take(4)
                ->get(),
        ]);
    }
}

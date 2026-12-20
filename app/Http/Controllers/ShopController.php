<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('Shop', $this->products($request));
    }

    public function category(Request $request, string $slug): Response
    {
        $category = Category::where('slug', $slug)->firstOrFail();

        return Inertia::render('Shop', [
            ...$this->products($request, $slug),
            'activeCategory' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'image_url' => $category->image_url,
            ],
        ]);
    }

    /** @return array<string, mixed> */
    private function products(Request $request, ?string $forcedCategory = null): array
    {
        $search = trim((string) $request->input('q', ''));
        $category = $forcedCategory ?? (string) $request->input('category', '');
        $sort = (string) $request->input('sort', 'featured');

        $query = Product::active()->with('category');

        if ($category !== '') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category));
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('short_description', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");
            });
        }

        match ($sort) {
            'price_asc' => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            'newest' => $query->latest(),
            'name' => $query->orderBy('name'),
            default => $query->orderBy('is_featured', 'desc')->orderBy('sort_order'),
        };

        $products = $query->paginate(12)->withQueryString();

        return [
            'products' => $products,
            'filters' => ['q' => $search, 'category' => $category, 'sort' => $sort],
        ];
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Support\Html;
use App\Support\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->input('q', ''));

        $products = Product::with('category')
            ->when($search, fn ($query) => $query->where('name', 'like', "%{$search}%")->orWhere('sku', 'like', "%{$search}%"))
            ->orderBy('sort_order')
            ->latest('id')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('admin/Products', [
            'products' => $products,
            'categories' => Category::orderBy('sort_order')->get(['id', 'name']),
            'filters' => ['q' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validate($request);
        unset($data['image'], $data['gallery'], $data['gallery_files'], $data['specs']);

        $data['image'] = Media::store($request->file('image'), 'products') ?: '/images/products/placeholder.svg';
        $data['gallery'] = $this->gallery($request);
        $data['specs'] = $this->specs($request);
        $data['slug'] = $this->slug($data['name']);

        Product::create($data);

        return back()->with('success', 'Product created.');
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $data = $this->validate($request, $product->id);
        unset($data['image'], $data['gallery'], $data['gallery_files'], $data['specs']);

        $image = Media::store($request->file('image'), 'products');
        if ($image) {
            Media::delete($product->image);
            $data['image'] = $image;
        }

        $data['gallery'] = $this->gallery($request);
        $data['specs'] = $this->specs($request);
        $data['slug'] = $this->slug($data['name'], $product->id);

        $product->update($data);

        return back()->with('success', 'Product updated.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        Media::delete($product->image);
        foreach ($product->gallery ?? [] as $path) {
            Media::delete($path);
        }
        $product->delete();

        return back()->with('success', 'Product deleted.');
    }

    /** @return array<string, mixed> */
    private function validate(Request $request, ?int $ignore = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'short_description' => ['nullable', 'string', 'max:300'],
            'description' => ['nullable', 'string', 'max:10000'],
            'price' => ['required', 'numeric', 'min:0'],
            'compare_price' => ['nullable', 'numeric', 'min:0'],
            'sku' => ['nullable', 'string', 'max:60'],
            'stock' => ['nullable', 'integer', 'min:0'],
            'image' => ['nullable', 'image', 'max:4096'],
            'gallery' => ['nullable', 'array', 'max:8'],
            'gallery.*' => ['nullable', 'string', 'max:250'],
            'gallery_files' => ['nullable', 'array', 'max:8'],
            'gallery_files.*' => ['image', 'max:4096'],
            'specs' => ['nullable', 'array', 'max:15'],
            'specs.*.key' => ['nullable', 'string', 'max:60'],
            'specs.*.value' => ['nullable', 'string', 'max:150'],
            'is_featured' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
        ]);

        $data['description'] = Html::clean($data['description'] ?? null);

        return $data;
    }

    /** @return array<int, string> */
    private function gallery(Request $request): array
    {
        $paths = collect((array) $request->input('gallery', []))
            ->filter(fn ($item) => is_string($item) && $item !== '')
            ->values()
            ->all();

        foreach ((array) $request->file('gallery_files', []) as $file) {
            $path = Media::store($file, 'products');
            if ($path) {
                $paths[] = $path;
            }
        }

        return array_slice(array_values(array_unique($paths)), 0, 8);
    }

    /** @return array<string, string> */
    private function specs(Request $request): array
    {
        $specs = [];
        foreach ((array) $request->input('specs', []) as $row) {
            if (is_array($row) && filled($row['key'] ?? null)) {
                $specs[(string) $row['key']] = (string) ($row['value'] ?? '');
            }
        }

        return $specs;
    }

    private function slug(string $name, ?int $ignore = null): string
    {
        $base = Str::slug($name) ?: 'product';
        $slug = $base;
        $counter = 2;

        $query = Product::where('slug', $slug);
        if ($ignore) {
            $query->where('id', '!=', $ignore);
        }

        while ($query->exists()) {
            $slug = $base.'-'.$counter++;
            $query = Product::where('slug', $slug);
            if ($ignore) {
                $query->where('id', '!=', $ignore);
            }
        }

        return $slug;
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Support\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Categories', [
            'categories' => Category::withCount('products')->orderBy('sort_order')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validate($request);
        unset($data['image']);
        $data['image'] = Media::store($request->file('image'), 'categories') ?: '/images/category-placeholder.svg';

        Category::create($data);

        return back()->with('success', 'Category created.');
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $data = $this->validate($request, $category->id);
        unset($data['image']);
        $image = Media::store($request->file('image'), 'categories');

        if ($image) {
            Media::delete($category->image);
            $data['image'] = $image;
        }

        $category->update($data);

        return back()->with('success', 'Category updated.');
    }

    public function destroy(Category $category): RedirectResponse
    {
        Media::delete($category->image);
        $category->delete();

        return back()->with('success', 'Category deleted.');
    }

    /** @return array<string, mixed> */
    private function validate(Request $request, ?int $ignore = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'slug' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:1000'],
            'image' => ['nullable', 'image', 'max:4096'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $data['slug'] = Str::slug(($data['slug'] ?? '') ?: $data['name']);
        $query = Category::where('slug', $data['slug']);
        if ($ignore) {
            $query->where('id', '!=', $ignore);
        }
        if ($query->exists()) {
            $data['slug'] .= '-'.Str::lower(Str::random(4));
        }
        $data['sort_order'] = $data['sort_order'] ?? 0;
        $data['is_active'] = $request->boolean('is_active');

        return $data;
    }
}

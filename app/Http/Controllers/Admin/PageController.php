<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Support\Html;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Pages', [
            'pages' => Page::orderBy('sort_order')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validate($request);
        $data['slug'] = $this->slug(($data['slug'] ?? '') ?: $data['title']);

        Page::create($data);

        return back()->with('success', 'Page created.');
    }

    public function update(Request $request, Page $page): RedirectResponse
    {
        $data = $this->validate($request);
        $data['slug'] = $this->slug(($data['slug'] ?? '') ?: $page->slug, $page->id);

        $page->update($data);

        return back()->with('success', 'Page updated.');
    }

    public function destroy(Page $page): RedirectResponse
    {
        $page->delete();

        return back()->with('success', 'Page deleted.');
    }

    /** @return array<string, mixed> */
    private function validate(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:120'],
            'body' => ['nullable', 'string', 'max:50000'],
            'meta_description' => ['nullable', 'string', 'max:300'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['sometimes', 'boolean'],
            'show_in_footer' => ['sometimes', 'boolean'],
        ]);

        $data['is_active'] = $request->boolean('is_active');
        $data['show_in_footer'] = $request->boolean('show_in_footer');
        $data['body'] = Html::clean($data['body'] ?? null);

        return $data;
    }

    private function slug(string $title, ?int $ignore = null): string
    {
        $base = Str::slug($title) ?: 'page';
        $slug = $base;
        $counter = 2;

        $query = Page::where('slug', $slug);
        if ($ignore) {
            $query->where('id', '!=', $ignore);
        }

        while ($query->exists()) {
            $slug = $base.'-'.$counter++;
            $query = Page::where('slug', $slug);
            if ($ignore) {
                $query->where('id', '!=', $ignore);
            }
        }

        return $slug;
    }
}

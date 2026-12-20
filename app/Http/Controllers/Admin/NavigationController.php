<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NavigationItem;
use App\Support\Html;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NavigationController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Navigation', [
            'items' => NavigationItem::tree(false),
            'options' => NavigationItem::orderBy('sort_order')->get(['id', 'label', 'parent_id']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validate($request);

        NavigationItem::create($data);

        return back()->with('success', 'Menu item added.');
    }

    public function update(Request $request, NavigationItem $navigation): RedirectResponse
    {
        $data = $this->validate($request);

        if ($data['parent_id'] === $navigation->id) {
            return back()->with('error', 'An item cannot be its own parent.');
        }

        if ($data['parent_id'] && NavigationItem::where('id', $data['parent_id'])->where('parent_id', $navigation->id)->exists()) {
            return back()->with('error', 'Menu supports two levels only.');
        }

        $navigation->update($data);

        return back()->with('success', 'Menu item updated.');
    }

    public function destroy(NavigationItem $navigation): RedirectResponse
    {
        $navigation->delete();

        return back()->with('success', 'Menu item and its submenu removed.');
    }

    public function reorder(Request $request, NavigationItem $navigation): RedirectResponse
    {
        $direction = $request->validate(['direction' => ['required', 'in:up,down']])['direction'];

        $siblings = NavigationItem::where('parent_id', $navigation->parent_id)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $siblings->each(fn (NavigationItem $item, int $index) => $item->update(['sort_order' => $index + 1]));

        $current = $siblings->search(fn (NavigationItem $item) => $item->id === $navigation->id);
        $target = $current + ($direction === 'up' ? -1 : 1);

        if ($current !== false && $target >= 0 && $target < $siblings->count()) {
            $first = $siblings[$current];
            $second = $siblings[$target];
            $first->update(['sort_order' => $target + 1]);
            $second->update(['sort_order' => $current + 1]);
        }

        return back()->with('success', 'Menu order updated.');
    }

    /** @return array<string, mixed> */
    private function validate(Request $request): array
    {
        $data = $request->validate([
            'label' => ['required', 'string', 'max:80'],
            'href' => ['required', 'string', 'max:200', function ($attribute, $value, $fail) {
                if (! Html::safeUrl((string) $value)) {
                    $fail('Use an internal path or an http(s), mailto: or tel: link.');
                }
            }],
            'parent_id' => ['sometimes', 'nullable', 'integer', 'exists:navigation_items,id'],
            'icon' => ['nullable', 'string', 'max:60'],
            'badge' => ['nullable', 'string', 'max:30'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['sometimes', 'boolean'],
            'open_new_tab' => ['sometimes', 'boolean'],
        ]);

        $data['parent_id'] ??= null;
        $data['is_active'] = $request->boolean('is_active');
        $data['open_new_tab'] = $request->boolean('open_new_tab');

        return $data;
    }
}

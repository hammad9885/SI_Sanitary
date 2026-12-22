<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Slider;
use App\Support\Html;
use App\Support\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SliderController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Sliders', [
            'sliders' => Slider::orderBy('sort_order')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validate($request);
        unset($data['image']);
        $data['image'] = Media::store($request->file('image'), 'sliders') ?: '/images/hero.svg';

        Slider::create($data);

        return back()->with('success', 'Slide added.');
    }

    public function update(Request $request, Slider $slider): RedirectResponse
    {
        $data = $this->validate($request);
        unset($data['image']);

        $image = Media::store($request->file('image'), 'sliders');
        if ($image) {
            Media::delete($slider->image);
            $data['image'] = $image;
        }

        $slider->update($data);

        return back()->with('success', 'Slide updated.');
    }

    public function destroy(Slider $slider): RedirectResponse
    {
        Media::delete($slider->image);
        $slider->delete();

        return back()->with('success', 'Slide deleted.');
    }

    /** @return array<string, mixed> */
    private function validate(Request $request): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'subtitle' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:600'],
            'cta_text' => ['nullable', 'string', 'max:60'],
            'cta_link' => ['nullable', 'string', 'max:200', function ($attribute, $value, $fail) {
                if ($value !== null && $value !== '' && ! Html::safeUrl((string) $value)) {
                    $fail('Use an internal path or an http(s), mailto: or tel: link.');
                }
            }],
            'image' => ['nullable', 'image', 'max:4096'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
    }
}

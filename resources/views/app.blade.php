<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @php
            $faviconPath = \App\Models\Setting::get('favicon_image');
            $faviconUrl = $faviconPath
                ? (str_starts_with($faviconPath, '/') || str_starts_with($faviconPath, 'http') || str_starts_with($faviconPath, 'https')
                    ? $faviconPath
                    : '/storage/'.$faviconPath)
                : '';
            $metaTitle = \App\Models\Setting::get('meta_title') ?: \App\Models\Setting::get('site_name') ?: config('app.name', 'Laravel');
            $metaDescription = \App\Models\Setting::get('meta_description');
            $metaKeywords = \App\Models\Setting::get('meta_keywords');
        @endphp

        @if ($faviconUrl)
            <link rel="icon" href="{{ $faviconUrl }}">
        @else
            {{-- No site icon: browsers are told explicitly so no cached/default favicon appears. --}}
            <link rel="icon" href="data:,">
        @endif

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ $metaTitle }}</title>
        </x-inertia::head>
        @if ($metaDescription)
            <meta name="description" content="{{ $metaDescription }}" data-inertia="site-description">
        @endif
        @if ($metaKeywords)
            <meta name="keywords" content="{{ $metaKeywords }}" data-inertia="site-keywords">
        @endif
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>

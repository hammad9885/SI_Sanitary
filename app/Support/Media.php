<?php

namespace App\Support;

class Media
{
    /**
     * Turn a stored media path into a public URL.
     */
    public static function url(?string $path, string $fallback = '/images/placeholder.svg'): string
    {
        if (! $path) {
            return $fallback;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://') || str_starts_with($path, '/')) {
            return $path;
        }

        return '/storage/'.$path;
    }

    /**
     * Store an uploaded image in the public disk and return its relative path.
     */
    public static function store($file, string $folder): ?string
    {
        if (! $file || ! $file->isValid()) {
            return null;
        }

        return $file->store($folder, 'public');
    }

    public static function delete(?string $path): void
    {
        if ($path && ! str_starts_with($path, '/') && ! str_starts_with($path, 'http')) {
            \Illuminate\Support\Facades\Storage::disk('public')->delete($path);
        }
    }
}

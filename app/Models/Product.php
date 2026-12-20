<?php

namespace App\Models;

use App\Support\Media;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int|null $category_id
 * @property string $name
 * @property string $slug
 * @property float $price
 * @property string|null $image
 * @property bool $is_active
 * @property bool $is_featured
 */
#[Fillable([
    'category_id', 'name', 'slug', 'short_description', 'description', 'price',
    'compare_price', 'sku', 'stock', 'image', 'gallery', 'specs',
    'is_featured', 'is_active', 'sort_order',
])]
#[Appends(['image_url', 'gallery_urls'])]
class Product extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'compare_price' => 'decimal:2',
            'gallery' => 'array',
            'specs' => 'array',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
            'stock' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @param Builder<self> $query */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }

    public function getImageUrlAttribute(): string
    {
        return Media::url($this->image);
    }

    /** @return array<int, string> */
    public function getGalleryUrlsAttribute(): array
    {
        return array_map(fn ($path) => Media::url($path), $this->gallery ?? []);
    }
}

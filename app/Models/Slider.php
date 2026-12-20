<?php

namespace App\Models;

use App\Support\Media;
use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $title
 * @property string|null $subtitle
 * @property string|null $description
 * @property string|null $image
 * @property string|null $cta_text
 * @property string $cta_link
 * @property int $sort_order
 * @property bool $is_active
 */
#[Fillable(['title', 'subtitle', 'description', 'image', 'cta_text', 'cta_link', 'sort_order', 'is_active'])]
#[Appends(['image_url'])]
class Slider extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'sort_order' => 'integer'];
    }

    /** @param Builder<self> $query */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }

    public function getImageUrlAttribute(): string
    {
        return Media::url($this->image, '/images/hero.svg');
    }
}

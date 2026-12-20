<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int|null $parent_id
 * @property string $label
 * @property string $href
 * @property string|null $icon
 * @property string|null $badge
 * @property int $sort_order
 * @property bool $is_active
 * @property bool $open_new_tab
 */
#[Fillable(['parent_id', 'label', 'href', 'icon', 'badge', 'sort_order', 'is_active', 'open_new_tab'])]
class NavigationItem extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'open_new_tab' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id')->orderBy('sort_order')->orderBy('id');
    }

    /** @param Builder<self> $query */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }

    /** @return array<int, array<string, mixed>> */
    public static function tree(bool $onlyActive = true): array
    {
        $query = static::query()->with('children');

        if ($onlyActive) {
            $query->active()->whereNull('parent_id');
        } else {
            $query->whereNull('parent_id');
        }

        return $query->orderBy('sort_order')->orderBy('id')->get()->map(function (self $item) use ($onlyActive) {
            $children = $onlyActive
                ? $item->children()->active()->get()
                : $item->children;

            return [
                'id' => $item->id,
                'parent_id' => $item->parent_id,
                'label' => $item->label,
                'href' => $item->href,
                'icon' => $item->icon,
                'badge' => $item->badge,
                'sort_order' => $item->sort_order,
                'is_active' => $item->is_active,
                'open_new_tab' => $item->open_new_tab,
                'children' => $children->map(fn (self $child) => [
                    'id' => $child->id,
                    'parent_id' => $child->parent_id,
                    'label' => $child->label,
                    'href' => $child->href,
                    'icon' => $child->icon,
                    'badge' => $child->badge,
                    'sort_order' => $child->sort_order,
                    'is_active' => $child->is_active,
                    'open_new_tab' => $child->open_new_tab,
                ])->all(),
            ];
        })->all();
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $title
 * @property string $slug
 * @property string|null $body
 * @property bool $is_active
 * @property bool $show_in_footer
 */
#[Fillable(['title', 'slug', 'body', 'meta_description', 'is_active', 'show_in_footer', 'sort_order'])]
class Page extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'show_in_footer' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}

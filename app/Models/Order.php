<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $order_number
 * @property string $status
 * @property float $total
 */
#[Fillable([
    'customer_id', 'order_number', 'customer_name', 'email', 'phone', 'address', 'city',
    'postal_code', 'notes', 'subtotal', 'shipping', 'total', 'status',
])]
class Order extends Model
{
    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['guard', 'user_id', 'customer_id', 'email', 'ip_address', 'user_agent', 'status', 'logged_in_at'])]
class LoginLog extends Model
{
    protected function casts(): array
    {
        return ['logged_in_at' => 'datetime'];
    }
}

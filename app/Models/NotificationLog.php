<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['channel', 'event', 'recipient', 'subject', 'message', 'payload', 'status', 'url'])]
class NotificationLog extends Model
{
    protected function casts(): array
    {
        return ['payload' => 'array'];
    }
}

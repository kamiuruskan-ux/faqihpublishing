<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    protected $guarded = [];

    protected $casts = [
        'is_best_seller' => 'boolean',
        'is_new_release' => 'boolean',
    ];
}

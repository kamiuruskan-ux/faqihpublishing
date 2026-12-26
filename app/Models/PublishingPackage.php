<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PublishingPackage extends Model
{
    protected $guarded = [];

    protected $casts = [
        'features' => 'array',
        'popular' => 'boolean',
    ];
}

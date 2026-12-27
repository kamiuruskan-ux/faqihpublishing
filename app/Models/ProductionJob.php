<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductionJob extends Model
{
    protected $guarded = [];

    protected $casts = [
        'payload' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function project()
    {
        return $this->belongsTo(ManuscriptProject::class, 'project_id');
    }
}

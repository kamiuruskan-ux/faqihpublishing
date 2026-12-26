<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CoverProposal extends Model
{
    protected $guarded = [];

    protected $casts = [
        'is_approved' => 'boolean',
    ];

    public function project()
    {
        return $this->belongsTo(ManuscriptProject::class, 'project_id');
    }
}

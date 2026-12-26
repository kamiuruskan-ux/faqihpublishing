<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RoyaltyRecord extends Model
{
    protected $guarded = [];

    protected $casts = [
        'payout_date' => 'date',
    ];

    public function project()
    {
        return $this->belongsTo(ManuscriptProject::class, 'project_id');
    }
}

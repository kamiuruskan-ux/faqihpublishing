<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectMessage extends Model
{
    protected $fillable = [
        'project_id',
        'user_id',
        'sender_role',
        'sender_name',
        'message',
        'read_by_admin_at',
        'read_by_author_at',
    ];

    protected $casts = [
        'read_by_admin_at' => 'datetime',
        'read_by_author_at' => 'datetime',
    ];

    public function project()
    {
        return $this->belongsTo(ManuscriptProject::class, 'project_id');
    }
}

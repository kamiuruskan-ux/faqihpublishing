<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ManualInvoice extends Model
{
    protected $fillable = [
        'project_id',
        'user_id',
        'invoice_number',
        'invoice_date',
        'customer_name',
        'customer_email',
        'customer_phone',
        'customer_address',
        'payment_method',
        'payment_status',
        'paid_at',
        'payment_type',
        'book_title',
        'items',
        'subtotal',
        'discount',
        'total_amount',
        'notes',
    ];

    protected $casts = [
        'items' => 'array',
        'paid_at' => 'datetime',
    ];

    public function project()
    {
        return $this->belongsTo(ManuscriptProject::class, 'project_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

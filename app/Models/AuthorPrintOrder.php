<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuthorPrintOrder extends Model
{
    protected $fillable = [
        'project_id',
        'user_id',
        'order_number',
        'copies',
        'unit_price',
        'total_amount',
        'shipping_address',
        'status',
        'receipt_path',
        'rejection_reason',
        'tracking_resi',
        'paid_at',
    ];

    protected $casts = [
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

    public function isPaid(): bool
    {
        return in_array($this->status, ['Paid', 'Printing', 'Shipped'], true);
    }

    public static function generateOrderNumber(ManuscriptProject $project): string
    {
        $seq = (int) self::max('id') + 1;
        do {
            $num = 'PRT-' . date('Y') . '-' . str_pad((string) $seq, 4, '0', STR_PAD_LEFT);
            $seq++;
        } while (self::where('order_number', $num)->exists());

        return $num;
    }
}

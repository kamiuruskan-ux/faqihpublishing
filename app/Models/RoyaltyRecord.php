<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RoyaltyRecord extends Model
{
    protected $fillable = [
        'project_id',
        'book_order_id',
        'external_firebase_id',
        'book_title',
        'author_name',
        'author_email',
        'channel',
        'copies_sold',
        'unit_price',
        'gross_revenue',
        'author_royalty_amount',
        'publisher_net_profit',
        'payout_status',
        'payout_date',
        'bank_account_details',
        'notes',
    ];

    protected $casts = [
        'payout_date' => 'date',
    ];

    public function project()
    {
        return $this->belongsTo(ManuscriptProject::class, 'project_id');
    }

    public function bookOrder()
    {
        return $this->belongsTo(BookOrder::class, 'book_order_id');
    }
}

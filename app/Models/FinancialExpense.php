<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FinancialExpense extends Model
{
    protected $guarded = [];

    protected $casts = [
        'expense_date' => 'date',
    ];
}

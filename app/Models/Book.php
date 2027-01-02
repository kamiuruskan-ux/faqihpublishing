<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    protected $fillable = [
        'project_id',
        'user_id',
        'slug',
        'title',
        'subtitle',
        'author_name',
        'author_avatar',
        'author_bio',
        'cover_image',
        'manuscript_path',
        'isbn',
        'publishing_type',
        'book_size',
        'paper_type',
        'cover_type',
        'page_count',
        'publish_year',
        'price',
        'discount_price',
        'category',
        'synopsis',
        'sample_chapter_text',
        'shopee_url',
        'tokopedia_url',
        'google_play_url',
        'whatsapp_buy_url',
        'direct_buy_available',
        'is_best_seller',
        'is_new_release',
        'stock_count',
        'sold_count',
    ];

    protected $casts = [
        'is_best_seller' => 'boolean',
        'is_new_release' => 'boolean',
        'direct_buy_available' => 'boolean',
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

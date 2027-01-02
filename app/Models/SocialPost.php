<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SocialPost extends Model
{
    protected $guarded = [];

    protected $casts = [
        'media_urls' => 'array',
        'carousel_quotes' => 'array',
        'scheduled_date' => 'date',
        'scheduled_at' => 'datetime',
        'published_at' => 'datetime',
        'approved_at' => 'datetime',
    ];

    public function project()
    {
        return $this->belongsTo(ManuscriptProject::class, 'project_id');
    }

    public function book()
    {
        return $this->belongsTo(Book::class, 'book_id');
    }

    public function allMediaUrls(): array
    {
        $urls = is_array($this->media_urls) ? array_values(array_filter($this->media_urls, fn ($u) => is_string($u) && trim($u) !== '')) : [];
        if (!empty($urls)) {
            return $urls;
        }
        return !empty($this->image_url) ? [(string) $this->image_url] : [];
    }

    public function isCarousel(): bool
    {
        return count($this->allMediaUrls()) > 1;
    }
}

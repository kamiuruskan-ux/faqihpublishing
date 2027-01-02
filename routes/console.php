<?php

use App\Models\SocialPost;
use App\Services\SocialPublisherService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('faqih:publish-scheduled-posts', function () {
    $due = SocialPost::with('project')
        ->where('status', 'scheduled')
        ->whereNotNull('scheduled_at')
        ->where('scheduled_at', '<=', now())
        ->orderBy('scheduled_at')
        ->get();

    if ($due->isEmpty()) {
        $this->info('Tidak ada jadwal posting sosmed yang jatuh tempo.');
        return;
    }

    foreach ($due as $post) {
        $res = SocialPublisherService::publish($post);
        $this->info("Post #{$res->id} ({$res->platform}) => {$res->status}" . ($res->error_message ? " [{$res->error_message}]" : ''));
    }
})->purpose('Publikasikan posting Instagram & Facebook yang terjadwal');

Schedule::command('faqih:publish-scheduled-posts')->everyFiveMinutes();

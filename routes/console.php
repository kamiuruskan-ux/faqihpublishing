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

Artisan::command('faqih:cleanup-stale-jobs', function () {
    $stale = \App\Models\ProductionJob::where('status', 'processing')
        ->where('started_at', '<', now()->subHours(2))
        ->update([
            'status' => 'failed',
            'completed_at' => now(),
            'result_message' => 'Melewati batas waktu pemrosesan (2 jam). Silakan klik Retry di Panel Admin.',
        ]);
    $this->info("Pembersihan antrean macet selesai: {$stale} job diperbarui.");
})->purpose('Tandai job Studio Bridge yang macet lebih dari 2 jam sebagai failed');

Artisan::command('faqih:backup-database', function () {
    $dir = storage_path('app/backups');
    if (!is_dir($dir)) mkdir($dir, 0755, true);
    $payload = [
        'exported_at' => now()->toIso8601String(),
        'books' => \App\Models\Book::all(),
        'projects' => \App\Models\ManuscriptProject::all(),
        'royalties' => \App\Models\RoyaltyRecord::all(),
        'book_orders' => \App\Models\BookOrder::all(),
        'manual_invoices' => \App\Models\ManualInvoice::all(),
        'expenses' => \App\Models\FinancialExpense::all(),
        'packages' => \App\Models\PublishingPackage::all(),
        'articles' => \App\Models\Article::all(),
        'settings' => \App\Models\SiteSetting::all(),
    ];
    $file = $dir . DIRECTORY_SEPARATOR . 'backup_' . now()->format('Y-m-d') . '.json';
    file_put_contents($file, json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

    // Pertahankan 7 hari backup terakhir
    $files = glob($dir . DIRECTORY_SEPARATOR . 'backup_*.json') ?: [];
    sort($files);
    while (count($files) > 7) {
        $oldest = array_shift($files);
        if ($oldest && file_exists($oldest)) @unlink($oldest);
    }
    $this->info("Backup harian tersimpan: {$file}");
})->purpose('Buat backup JSON harian database Faqih Publishing (simpan 7 hari terakhir)');

Schedule::command('faqih:cleanup-stale-jobs')->hourly();
Schedule::command('faqih:backup-database')->dailyAt('02:00');

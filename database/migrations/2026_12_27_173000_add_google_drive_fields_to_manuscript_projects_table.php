<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('manuscript_projects', function (Blueprint $table) {
            if (!Schema::hasColumn('manuscript_projects', 'google_drive_folder_url')) {
                $table->string('google_drive_folder_url', 500)->nullable()->after('perpusnas_verdict');
            }
            if (!Schema::hasColumn('manuscript_projects', 'google_drive_files')) {
                $table->json('google_drive_files')->nullable()->after('google_drive_folder_url');
            }
        });
    }

    public function down(): void
    {
        Schema::table('manuscript_projects', function (Blueprint $table) {
            $table->dropColumn(['google_drive_folder_url', 'google_drive_files']);
        });
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('manuscript_projects', function (Blueprint $table) {
            if (!Schema::hasColumn('manuscript_projects', 'promo_kit')) {
                $table->json('promo_kit')->nullable()->after('google_drive_files');
            }
        });
    }

    public function down(): void
    {
        Schema::table('manuscript_projects', function (Blueprint $table) {
            $table->dropColumn('promo_kit');
        });
    }
};

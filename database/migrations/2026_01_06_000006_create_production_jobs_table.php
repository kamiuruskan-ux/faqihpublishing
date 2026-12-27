<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('production_jobs')) {
            Schema::create('production_jobs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('project_id')->constrained('manuscript_projects')->cascadeOnDelete();
                $table->string('job_type'); // propose_covers, revise_cover, process_layout, inject_isbn
                $table->json('payload')->nullable();
                $table->string('status')->default('queued'); // queued, processing, completed, failed
                $table->text('result_message')->nullable();
                $table->timestamp('started_at')->nullable();
                $table->timestamp('completed_at')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('production_jobs');
    }
};

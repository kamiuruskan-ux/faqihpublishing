<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (Schema::hasTable('books')) {
            Schema::table('books', function (Blueprint $table) {
                if (!Schema::hasColumn('books', 'is_preorder')) {
                    $table->boolean('is_preorder')->default(false)->after('is_new_release');
                }
                if (!Schema::hasColumn('books', 'preorder_price')) {
                    $table->unsignedInteger('preorder_price')->nullable()->after('discount_price');
                }
                if (!Schema::hasColumn('books', 'preorder_note')) {
                    $table->string('preorder_note', 255)->nullable()->after('preorder_price');
                }
                if (!Schema::hasColumn('books', 'preorder_end_date')) {
                    $table->date('preorder_end_date')->nullable()->after('preorder_note');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('books')) {
            Schema::table('books', function (Blueprint $table) {
                foreach (['is_preorder', 'preorder_price', 'preorder_note', 'preorder_end_date'] as $col) {
                    if (Schema::hasColumn('books', $col)) {
                        $table->dropColumn($col);
                    }
                }
            });
        }
    }
};

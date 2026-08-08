<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations for workflow status in permits.
     */
    public function up(): void
    {
        Schema::table('permits', function (Blueprint $table) {
            // Workflow status: draft, pending_supervisor, pending_hse, pending_area_owner, approved, rejected, expired
            if (!Schema::hasColumn('permits', 'status')) {
                $table->enum('status', [
                    'draft',
                    'pending_supervisor',
                    'pending_hse',
                    'pending_area_owner',
                    'approved',
                    'rejected',
                    'expired'
                ])->default('draft')->after('title');
            } else {
                $table->string('status')->default('draft')->change();
            }

            $table->string('approval_token')->nullable()->after('status');
            $table->timestamp('status_changed_at')->nullable()->after('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('permits', function (Blueprint $table) {
            $table->dropColumn(['approval_token', 'status_changed_at']);
        });
    }
};

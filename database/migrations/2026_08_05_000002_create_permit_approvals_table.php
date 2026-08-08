<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations for permit approvals history.
     */
    public function up(): void
    {
        Schema::create('permit_approvals', function (Blueprint $table) {
            $table->id();
            $table->string('permit_id'); // Foreign key or permit code (e.g., PTW-1405-0001)
            $table->string('user_id')->nullable();
            $table->string('user_name');
            $table->string('role'); // SUPERVISOR, HSE, AREA_OWNER, MANAGER
            $table->enum('status', ['approved', 'rejected']);
            $table->text('comment')->nullable();
            $table->timestamp('signed_at');
            $table->string('signed_via')->default('WEB'); // WEB, N8N_QUICK_LINK, API
            $table->string('ip_address')->nullable();
            $table->timestamps();

            $table->index(['permit_id', 'role']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('permit_approvals');
    }
};

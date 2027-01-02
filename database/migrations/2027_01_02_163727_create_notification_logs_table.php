<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notification_logs', function (Blueprint $table) {
            $table->id();
            $table->string('channel', 20); // email / whatsapp
            $table->string('event', 40); // login / register / order / inquiry / admin_login / test
            $table->string('recipient', 255);
            $table->string('subject', 255)->nullable();
            $table->longText('message');
            $table->json('payload')->nullable();
            $table->string('status', 20)->default('sent'); // sent / failed / link
            $table->string('url', 1000)->nullable(); // wa.me fallback link
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notification_logs');
    }
};

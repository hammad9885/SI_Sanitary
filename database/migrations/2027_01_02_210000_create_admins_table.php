<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Dedicated admin table. Admin dashboard authentication now uses the
 * `admins` table / `admin` guard, while normal shoppers stay in `customers`.
 * Existing admin accounts are copied (ids and password hashes preserved);
 * the legacy `users` table is intentionally left untouched.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('admins')) {
            Schema::create('admins', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('email')->unique();
                $table->timestamp('email_verified_at')->nullable();
                $table->string('password');
                $table->rememberToken();
                $table->timestamps();
            });
        }

        if (Schema::hasTable('users') && DB::table('admins')->count() === 0) {
            $columns = ['id', 'name', 'email', 'email_verified_at', 'password', 'remember_token', 'created_at', 'updated_at'];
            $rows = DB::table('users')->select($columns)->get();

            foreach ($rows as $row) {
                DB::table('admins')->insert((array) $row);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('admins');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The owner signs in with two spellings of the same mailbox
 * (sirfantradersofficial@gmail.com and irfantradersofficial@gmail.com).
 * This keeps both addresses on the same admin account credentials by
 * provisioning the second address with the existing admin password hash.
 * It is additive only: no existing user, login or setting is changed/removed.
 */
return new class extends Migration
{
    private const PRIMARY_EMAIL = 'sirfantradersofficial@gmail.com';

    private const ALIAS_EMAIL = 'irfantradersofficial@gmail.com';

    public function up(): void
    {
        $primary = DB::table('users')->where('email', self::PRIMARY_EMAIL)->first();

        if (! $primary || DB::table('users')->where('email', self::ALIAS_EMAIL)->exists()) {
            return;
        }

        $now = now();

        DB::table('users')->insert([
            'name' => $primary->name ?? 'Admin',
            'email' => self::ALIAS_EMAIL,
            'email_verified_at' => $primary->email_verified_at ?? null,
            'password' => $primary->password,
            'remember_token' => null,
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }

    public function down(): void
    {
        DB::table('users')->where('email', self::ALIAS_EMAIL)->delete();
    }
};

<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Visitor;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Lab-guide test account (local use only)
        $admin = User::firstOrCreate(['email' => 'admin@example.com'], [
            'name' => 'Admin',
            'username' => 'admin',
            'password' => 'Admin12345',
            'age' => 30,
            'gender' => 'male',
            'role' => 'Secretary',
        ]);

        // Sample records from the term paper (section 4.3)
        $captain = User::firstOrCreate(['email' => 'juandelacruz01@example.com'], [
            'name' => 'Juan Dela Cruz',
            'username' => 'juandelacruz01',
            'password' => 'Password123',
            'age' => 35,
            'gender' => 'male',
            'role' => 'Captain',
        ]);

        if (Visitor::count() === 0) {
            Visitor::create([
                'user_id' => $captain->id,
                'full_name' => 'Maria Santos',
                'visit_date' => '2026-05-18',
                'purpose' => 'Barangay Clearance',
                'time_in' => '08:30',
                'time_out' => '09:00',
            ]);
        }
    }
}

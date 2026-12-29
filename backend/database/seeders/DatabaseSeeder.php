<?php

namespace Database\Seeders;

use App\Models\Level;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        Level::firstOrCreate(['name' => 'Ula'], ['sort_order' => 1, 'is_active' => true]);
        Level::firstOrCreate(['name' => 'Wustho'], ['sort_order' => 2, 'is_active' => true]);
    }
}

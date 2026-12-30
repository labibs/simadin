<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

#[Signature('app:create-admin-user')]
#[Description('Create or update an admin yayasan account.')]
class CreateAdminUser extends Command
{
    public function handle(): int
    {
        $name = trim($this->ask('Nama admin') ?? '');
        $email = strtolower(trim($this->ask('Email admin') ?? ''));
        $password = $this->secret('Kata sandi (minimal 12 karakter)') ?? '';
        $confirmation = $this->secret('Ulangi kata sandi') ?? '';

        try {
            validator(compact('name', 'email', 'password', 'confirmation'), [
                'name' => ['required', 'string', 'max:160'],
                'email' => ['required', 'email', 'max:190'],
                'password' => ['required', 'string', 'min:12'],
                'confirmation' => ['required', 'same:password'],
            ])->validate();
        } catch (ValidationException $exception) {
            foreach ($exception->errors() as $messages) {
                foreach ($messages as $message) {
                    $this->error($message);
                }
            }

            return self::FAILURE;
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => Hash::make($password),
                'roles' => ['admin_yayasan'],
                'is_active' => true,
            ],
        );

        $this->info('Akun admin yayasan siap digunakan.');

        return self::SUCCESS;
    }
}

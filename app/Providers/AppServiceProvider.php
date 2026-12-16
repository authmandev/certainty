<?php

namespace App\Providers;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // `artisan serve` strips env vars not on this list from the PHP server it
        // spawns. Flock's PHP needs PHPRC and PHP_INI_SCAN_DIR to find its php.ini
        // and extensions; without TEMP/TMP, PHP on Windows falls back to the
        // unwritable C:\Windows and every file upload fails.
        array_push(ServeCommand::$passthroughVariables, 'PHPRC', 'PHP_INI_SCAN_DIR', 'TEMP', 'TMP');
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureAuthorization();
    }

    /**
     * Define the application's authorization gates.
     */
    protected function configureAuthorization(): void
    {
        Gate::define('access-admin-panel', fn (User $user): bool => $user->isAdmin());
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}

<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class LandingV2Controller extends Controller
{
    /**
     * Show the motion-led, single-product landing page (client revision, v2).
     */
    public function __invoke(): Response
    {
        return Inertia::render('public/LandingV2', HomeController::landingProps());
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Visitor;

class DashboardController extends Controller
{
    public function index()
    {
        $today = now()->toDateString();

        return response()->json([
            'today' => $today,
            'visitors_today' => Visitor::whereDate('visit_date', $today)->count(),
            'still_inside' => Visitor::whereDate('visit_date', $today)->whereNull('time_out')->count(),
            'total_visitors' => Visitor::count(),
            'officials' => User::count(),
            'recent' => Visitor::whereDate('visit_date', $today)->orderByDesc('visitor_id')->limit(5)->get(),
        ]);
    }
}

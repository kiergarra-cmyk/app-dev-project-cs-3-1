<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Visitor;
use Illuminate\Http\Request;

class VisitorController extends Controller
{
    // List visitors. Optional ?search= (name or purpose) and ?date=YYYY-MM-DD
    public function index(Request $request)
    {
        $request->validate([
            'search' => 'nullable|string|max:100',
            'date' => 'nullable|date',
        ]);

        $visitors = Visitor::query()
            ->when($request->filled('date'), fn ($q) => $q->whereDate('visit_date', $request->input('date')))
            ->when($request->filled('search'), function ($q) use ($request) {
                $term = '%'.$request->input('search').'%';
                $q->where(fn ($w) => $w->where('full_name', 'like', $term)->orWhere('purpose', 'like', $term));
            })
            ->orderByDesc('visit_date')
            ->orderByDesc('visitor_id')
            ->limit(500)
            ->get();

        return response()->json($visitors);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'full_name' => 'required|string|max:100',
            'visit_date' => 'required|date',
            'purpose' => 'required|string|max:1000',
            'time_in' => 'required|date_format:H:i',
        ]);

        $visitor = Visitor::create($data + ['user_id' => $request->user()->id, 'time_out' => null]);

        AuditLog::record($request->user(), 'INSERT', 'visitors', $visitor->visitor_id, "Logged Time-In for {$visitor->full_name}");

        return response()->json($visitor, 201);
    }

    public function update(Request $request, int $id)
    {
        $visitor = Visitor::findOrFail($id);

        $data = $request->validate([
            'full_name' => 'required|string|max:100',
            'visit_date' => 'required|date',
            'purpose' => 'required|string|max:1000',
            'time_in' => 'required|date_format:H:i',
            'time_out' => 'nullable|date_format:H:i',
        ]);

        $visitor->update($data);

        AuditLog::record($request->user(), 'UPDATE', 'visitors', $visitor->visitor_id, "Edited visitor record of {$visitor->full_name}");

        return response()->json($visitor->fresh());
    }

    // Record the time out. Uses the current time unless ?time_out=HH:MM is sent.
    public function timeOut(Request $request, int $id)
    {
        $visitor = Visitor::findOrFail($id);

        $data = $request->validate(['time_out' => 'nullable|date_format:H:i']);

        if (! $visitor->time_out) {
            $visitor->update(['time_out' => $data['time_out'] ?? now()->format('H:i')]);

            AuditLog::record($request->user(), 'UPDATE', 'visitors', $visitor->visitor_id, "Recorded Time-Out for {$visitor->full_name}");
        }

        return response()->json($visitor->fresh());
    }
}

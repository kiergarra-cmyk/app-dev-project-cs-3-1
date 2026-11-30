<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use App\Models\Visitor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class BarangayLogController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('username', $data['username'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        return response()->json([
            'user' => [
                'user_id' => $user->id,
                'full_name' => $user->name,
                'username' => $user->username,
                'role' => $user->role ?? 'Secretary',
            ],
        ]);
    }

    public function visitors()
    {
        return response()->json(Visitor::orderByDesc('visitor_id')->get());
    }

    public function storeVisitor(Request $request)
    {
        $data = $request->validate([
            'full_name' => ['required', 'string', 'max:100'],
            'visit_date' => ['required', 'date'],
            'purpose' => ['required', 'string'],
            'time_in' => ['required', 'string', 'max:20'],
            'actor' => ['nullable', 'string', 'max:120'],
        ]);

        $visitor = Visitor::create([
            'full_name' => $data['full_name'],
            'visit_date' => $data['visit_date'],
            'purpose' => $data['purpose'],
            'time_in' => $data['time_in'],
            'time_out' => null,
        ]);

        AuditLog::create([
            'actor' => $data['actor'] ?? 'System Official',
            'action_type' => 'INSERT',
            'table_name' => 'visitors',
            'record_id' => $visitor->visitor_id,
            'details' => "Logged Time-In for {$visitor->full_name}",
            'action_time' => now(),
        ]);

        return response()->json($visitor, 201);
    }

    public function timeOutVisitor(Request $request, int $id)
    {
        $visitor = Visitor::findOrFail($id);

        if (! $visitor->time_out) {
            $visitor->update([
                'time_out' => $request->input('time_out', now()->format('h:i A')),
            ]);

            AuditLog::create([
                'actor' => $request->input('actor', 'System Official'),
                'action_type' => 'UPDATE',
                'table_name' => 'visitors',
                'record_id' => $visitor->visitor_id,
                'details' => "Recorded Time-Out for {$visitor->full_name}",
                'action_time' => now(),
            ]);
        }

        return response()->json($visitor);
    }

    public function officials()
    {
        return response()->json(User::orderBy('id')->get());
    }

    public function storeOfficial(Request $request)
    {
        $data = $request->validate([
            'full_name' => ['required', 'string', 'max:100'],
            'username' => ['required', 'string', 'max:50', 'unique:users,username'],
            'password' => ['nullable', 'string', 'min:6'],
            'role' => ['required', 'string', 'max:50'],
            'actor' => ['nullable', 'string', 'max:120'],
        ]);

        $official = User::create([
            'name' => $data['full_name'],
            'username' => strtolower($data['username']),
            'password' => Hash::make($data['password'] ?? 'password123'),
            'role' => $data['role'],
        ]);

        AuditLog::create([
            'actor' => $data['actor'] ?? 'System Official',
            'action_type' => 'INSERT',
            'table_name' => 'users',
            'record_id' => $official->id,
            'details' => "Added official {$official->name} ({$official->role})",
            'action_time' => now(),
        ]);

        return response()->json($official, 201);
    }

    public function auditLogs()
    {
        return response()->json(AuditLog::orderByDesc('log_id')->get());
    }
}
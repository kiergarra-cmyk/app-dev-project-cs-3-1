<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class OfficialController extends Controller
{
    public function index()
    {
        return response()->json(User::orderBy('id')->get());
    }

    public function store(Request $request)
    {
        $this->authorizeManager($request);

        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:255|unique:users,email',
            'username' => 'nullable|string|max:50|unique:users,username',
            'password' => 'required|string|min:8|max:72',
            'age' => 'nullable|integer|min:18|max:120',
            'gender' => ['nullable', Rule::in(['male', 'female'])],
            'role' => ['required', Rule::in(User::ROLES)],
        ]);

        if (! empty($data['username'])) {
            $data['username'] = strtolower($data['username']);
        }

        $official = User::create($data); // password is hashed by the model cast

        AuditLog::record($request->user(), 'INSERT', 'users', $official->id, "Added official {$official->name} ({$official->role})");

        return response()->json($official, 201);
    }

    public function update(Request $request, int $id)
    {
        $this->authorizeManager($request);

        $official = User::findOrFail($id);

        $data = $request->validate([
            'name' => 'required|string|max:100',
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($official->id)],
            'username' => ['nullable', 'string', 'max:50', Rule::unique('users', 'username')->ignore($official->id)],
            'password' => 'nullable|string|min:8|max:72',
            'age' => 'nullable|integer|min:18|max:120',
            'gender' => ['nullable', Rule::in(['male', 'female'])],
            'role' => ['required', Rule::in(User::ROLES)],
        ]);

        if (empty($data['password'])) {
            unset($data['password']);
        }
        if (! empty($data['username'])) {
            $data['username'] = strtolower($data['username']);
        }

        $official->update($data);

        AuditLog::record($request->user(), 'UPDATE', 'users', $official->id, "Updated official {$official->name} ({$official->role})");

        return response()->json($official->fresh());
    }

    // Only the Captain and Secretary may add or change accounts.
    private function authorizeManager(Request $request): void
    {
        abort_unless(
            in_array($request->user()->role, ['Captain', 'Secretary'], true),
            403,
            'Only the Captain or Secretary can manage officials.'
        );
    }
}

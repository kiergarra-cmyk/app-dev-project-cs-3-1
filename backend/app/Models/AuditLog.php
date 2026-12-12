<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $primaryKey = 'log_id';

    protected $fillable = [
        'user_id',
        'actor',
        'action_type',
        'table_name',
        'record_id',
        'details',
        'action_time',
    ];

    protected $casts = [
        'action_time' => 'datetime',
    ];

    /** Write one audit entry on behalf of the authenticated user. */
    public static function record(?User $user, string $type, string $table, int $recordId, string $details): self
    {
        return self::create([
            'user_id' => $user?->id,
            'actor' => $user?->name ?? 'System',
            'action_type' => $type,
            'table_name' => $table,
            'record_id' => $recordId,
            'details' => mb_substr($details, 0, 255),
            'action_time' => now(),
        ]);
    }
}

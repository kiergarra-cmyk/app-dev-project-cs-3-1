<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $primaryKey = 'log_id';

    protected $fillable = [
        'actor',
        'action_type',
        'table_name',
        'record_id',
        'details',
        'action_time',
    ];
}
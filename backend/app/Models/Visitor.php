<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Visitor extends Model
{
    protected $primaryKey = 'visitor_id';

    protected $fillable = [
        'user_id',
        'full_name',
        'visit_date',
        'purpose',
        'time_in',
        'time_out',
    ];

    protected $casts = [
        'visit_date' => 'date:Y-m-d',
    ];
}

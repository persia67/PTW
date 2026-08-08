<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PermitApproval extends Model
{
    protected $table = 'permit_approvals';

    protected $fillable = [
        'permit_id',
        'user_id',
        'user_name',
        'role',
        'status',
        'comment',
        'signed_at',
        'signed_via',
        'ip_address'
    ];

    protected $casts = [
        'signed_at' => 'datetime',
    ];

    /**
     * Relationship: Get permit for this approval record.
     */
    public function permit(): BelongsTo
    {
        return $this->belongsTo(Permit::class, 'permit_id', 'id');
    }
}

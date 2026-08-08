<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Permit extends Model
{
    protected $table = 'permits';
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'serial_number',
        'form_code',
        'title',
        'description',
        'location',
        'area',
        'unit',
        'section',
        'equipment_code',
        'work_order_number',
        'company_name',
        'requested_by',
        'supervisor_personnel_code',
        'supervisor_phone',
        'issued_by',
        'hse_approved_by',
        'manager_approved_by',
        'status',
        'approval_token',
        'start_time',
        'end_time',
        'cancellation_reason'
    ];

    protected $casts = [
        'work_types' => 'array',
        'hazards' => 'array',
        'ppe' => 'array',
        'loto' => 'array',
        'start_time' => 'datetime',
        'end_time' => 'datetime',
        'status_changed_at' => 'datetime',
    ];

    /**
     * Relationship: Get all approval history records for this permit.
     */
    public function approvals(): HasMany
    {
        return $this->hasMany(PermitApproval::class, 'permit_id', 'id')->orderBy('signed_at', 'asc');
    }
}

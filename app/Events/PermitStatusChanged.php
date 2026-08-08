<?php

namespace App\Events;

use App\Models\Permit;
use App\Models\PermitApproval;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PermitStatusChanged
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public Permit $permit;
    public ?string $previousStatus;
    public ?PermitApproval $latestApproval;

    /**
     * Create a new event instance.
     */
    public function __construct(Permit $permit, ?string $previousStatus = null, ?PermitApproval $latestApproval = null)
    {
        $this->permit = $permit;
        $this->previousStatus = $previousStatus;
        $this->latestApproval = $latestApproval;
    }
}

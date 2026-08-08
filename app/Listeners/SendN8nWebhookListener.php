<?php

namespace App\Listeners;

use App\Events\PermitStatusChanged;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;

class SendN8nWebhookListener implements ShouldQueue
{
    use InteractsWithQueue;

    /**
     * Handle the event: Send complete permit payload to n8n Webhook URL
     */
    public function handle(PermitStatusChanged $event): void
    {
        $webhookUrl = config('services.n8n.webhook_url') ?? env('N8N_WEBHOOK_URL');
        if (!$webhookUrl) {
            Log::warning('N8N_WEBHOOK_URL is not configured in .env file.');
            return;
        }

        $permit = $event->permit;
        $baseUrl = config('app.url') ?? env('APP_URL', 'http://localhost:3000');

        // Calculate next approver role
        $nextRole = match ($permit->status) {
            'draft' => 'SUPERVISOR',
            'pending_supervisor' => 'SUPERVISOR',
            'pending_hse' => 'HSE',
            'pending_area_owner' => 'AREA_OWNER',
            default => 'NONE'
        };

        // Generate signed token for quick approval via messaging/email link
        $secretKey = env('APPROVAL_SECRET_KEY', 'danial-steel-ptw-secret-key-2026');
        $approveToken = base64_encode("{$permit->id}|{$nextRole}|approve|" . dechex(crc32("{$permit->id}:{$nextRole}:approve:{$secretKey}")));
        $rejectToken = base64_encode("{$permit->id}|{$nextRole}|reject|" . dechex(crc32("{$permit->id}:{$nextRole}:reject:{$secretKey}")));

        $payload = [
            'event' => 'PermitStatusChanged',
            'timestamp' => now()->toIso8601String(),
            'current_status' => $permit->status,
            'previous_status' => $event->previousStatus ?? 'none',
            'next_approver_role' => $nextRole,
            'permit' => [
                'id' => $permit->id,
                'serial_number' => $permit->serial_number ?? $permit->id,
                'title' => $permit->title,
                'description' => $permit->description,
                'location' => $permit->location,
                'area' => $permit->area,
                'unit' => $permit->unit,
                'requested_by' => $permit->requested_by,
                'status' => $permit->status,
                'start_time' => $permit->start_time,
                'end_time' => $permit->end_time,
            ],
            'latest_approval' => $event->latestApproval ? [
                'id' => $event->latestApproval->id,
                'user_name' => $event->latestApproval->user_name,
                'role' => $event->latestApproval->role,
                'status' => $event->latestApproval->status,
                'comment' => $event->latestApproval->comment,
                'signed_at' => $event->latestApproval->signed_at,
                'signed_via' => $event->latestApproval->signed_via,
            ] : null,
            'approval_urls' => [
                'approve_url' => "{$baseUrl}/api/v1/permits/{$permit->id}/approve?token={$approveToken}",
                'reject_url' => "{$baseUrl}/api/v1/permits/{$permit->id}/reject?token={$rejectToken}",
                'web_view_url' => "{$baseUrl}/?permitId={$permit->id}&token={$approveToken}",
            ]
        ];

        try {
            $response = Http::withHeaders([
                'X-PTW-Event' => 'PermitStatusChanged',
                'X-PTW-Permit-ID' => $permit->id,
            ])->post($webhookUrl, $payload);

            if ($response->successful()) {
                Log::info("n8n Webhook sent successfully for permit {$permit->id}");
            } else {
                Log::error("n8n Webhook returned status code {$response->status()} for permit {$permit->id}");
            }
        } catch (\Exception $e) {
            Log::error("Failed to send n8n Webhook: " . $e->getMessage());
        }
    }
}

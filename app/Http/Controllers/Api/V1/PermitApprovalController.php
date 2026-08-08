<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Permit;
use App\Models\PermitApproval;
use App\Events\PermitStatusChanged;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PermitApprovalController extends Controller
{
    /**
     * POST /api/v1/permits/{id}/approve
     * Approves permit and moves it to the next workflow stage
     */
    public function approve(Request $request, string $id)
    {
        $permit = Permit::with('approvals')->find($id);
        if (!$permit) {
            return response()->json(['success' => false, 'error' => 'Permit not found'], 404);
        }

        $token = $request->query('token') ?? $request->input('token');
        $userRole = $request->input('role', 'HSE');
        $userName = $request->input('user_name') ?? $request->input('userName', 'مقام مسئول');
        $userId = $request->input('user_id') ?? $request->input('userId', 'usr_auto');
        $comment = $request->input('comment') ?? $request->query('comment', 'تایید شده از طریق سامانه گردش‌کار / لینک هوشمند n8n');
        $signedVia = $token ? 'N8N_QUICK_LINK' : 'API';

        // Validate token if present
        if ($token) {
            $secretKey = env('APPROVAL_SECRET_KEY', 'danial-steel-ptw-secret-key-2026');
            $decoded = @base64_decode($token);
            $parts = explode('|', $decoded);
            if (count($parts) < 4 || $parts[0] !== $id || $parts[2] !== 'approve') {
                return response()->json(['success' => false, 'error' => 'Invalid or expired approval token'], 401);
            }
            $userRole = $parts[1];
            $userName = "مقام مسئول ({$userRole})";
        }

        $oldStatus = $permit->status;

        // Transition logic
        $newStatus = match ($oldStatus) {
            'draft', 'pending_supervisor' => 'pending_hse',
            'pending_hse' => 'pending_area_owner',
            'pending_area_owner' => 'approved',
            default => 'approved'
        };

        // Create permit approval record
        $approval = PermitApproval::create([
            'permit_id' => $permit->id,
            'user_id' => $userId,
            'user_name' => $userName,
            'role' => $userRole,
            'status' => 'approved',
            'comment' => $comment,
            'signed_at' => now(),
            'signed_via' => $signedVia,
            'ip_address' => $request->ip()
        ]);

        $permit->status = $newStatus;
        $permit->status_changed_at = now();
        $permit->save();

        // Dispatch PermitStatusChanged event for n8n Webhook
        event(new PermitStatusChanged($permit, $oldStatus, $approval));

        if ($request->wantsJson() || $request->isMethod('post')) {
            return response()->json([
                'success' => true,
                'message' => "Permit {$id} approved successfully",
                'status' => $newStatus,
                'permit' => $permit,
                'approval' => $approval
            ]);
        }

        return response("<h2>تایید پرمیت با موفقیت انجام شد</h2><p>پرمیت {$id} به وضعیت {$newStatus} ارتقا یافت.</p>");
    }

    /**
     * POST /api/v1/permits/{id}/reject
     * Rejects permit and sets status to rejected
     */
    public function reject(Request $request, string $id)
    {
        $permit = Permit::find($id);
        if (!$permit) {
            return response()->json(['success' => false, 'error' => 'Permit not found'], 404);
        }

        $token = $request->query('token') ?? $request->input('token');
        $userRole = $request->input('role', 'HSE');
        $userName = $request->input('user_name') ?? $request->input('userName', 'مقام مسئول');
        $userId = $request->input('user_id') ?? $request->input('userId', 'usr_auto');
        $comment = $request->input('comment') ?? $request->query('comment', 'عدم رعایت ضوابط ایمنی');
        $signedVia = $token ? 'N8N_QUICK_LINK' : 'API';

        if ($token) {
            $secretKey = env('APPROVAL_SECRET_KEY', 'danial-steel-ptw-secret-key-2026');
            $decoded = @base64_decode($token);
            $parts = explode('|', $decoded);
            if (count($parts) < 4 || $parts[0] !== $id || $parts[2] !== 'reject') {
                return response()->json(['success' => false, 'error' => 'Invalid or expired approval token'], 401);
            }
            $userRole = $parts[1];
            $userName = "مقام مسئول ({$userRole})";
        }

        $oldStatus = $permit->status;

        $approval = PermitApproval::create([
            'permit_id' => $permit->id,
            'user_id' => $userId,
            'user_name' => $userName,
            'role' => $userRole,
            'status' => 'rejected',
            'comment' => $comment,
            'signed_at' => now(),
            'signed_via' => $signedVia,
            'ip_address' => $request->ip()
        ]);

        $permit->status = 'rejected';
        $permit->cancellation_reason = $comment;
        $permit->status_changed_at = now();
        $permit->save();

        // Dispatch PermitStatusChanged event for n8n Webhook
        event(new PermitStatusChanged($permit, $oldStatus, $approval));

        return response()->json([
            'success' => true,
            'message' => "Permit {$id} rejected",
            'status' => 'rejected',
            'permit' => $permit,
            'approval' => $approval
        ]);
    }
}

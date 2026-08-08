<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Permit;
use App\Models\PermitApproval;
use App\Events\PermitStatusChanged;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PermitController extends Controller
{
    /**
     * GET /api/v1/permits
     * List all permits
     */
    public function index(): JsonResponse
    {
        $permits = Permit::with('approvals')->orderBy('created_at', 'desc')->get();
        return response()->json([
            'success' => true,
            'count' => $permits->count(),
            'data' => $permits
        ]);
    }

    /**
     * POST /api/v1/permits
     * Store new permit and trigger initial status change event for n8n
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id' => 'required|string',
            'title' => 'required|string',
            'description' => 'required|string',
            'location' => 'required|string',
            'requested_by' => 'required|string',
        ]);

        $permit = Permit::create(array_merge($request->all(), [
            'status' => $request->input('status', 'pending_supervisor'),
            'status_changed_at' => now()
        ]));

        // Dispatch initial event
        event(new PermitStatusChanged($permit, 'none'));

        return response()->json([
            'success' => true,
            'data' => $permit
        ], 201);
    }

    /**
     * GET /api/v1/permits/{id}
     * Show single permit with approvals
     */
    public function show(string $id): JsonResponse
    {
        $permit = Permit::with('approvals')->find($id);
        if (!$permit) {
            return response()->json(['success' => false, 'error' => 'Permit not found'], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $permit
        ]);
    }
}

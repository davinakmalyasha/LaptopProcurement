<?php

namespace App\Http\Controllers;

use App\Enums\RequestStatus;
use App\Http\Requests\CreatePORequest;
use App\Models\ProcurementRequest;
use App\Models\PurchaseOrder;
use App\Services\ProcurementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProcurementController extends Controller
{
    public function __construct(
        private ProcurementService $procurementService,
    ) {}

    public function pending(Request $request)
    {
        $requests = ProcurementRequest::where('status', \App\Enums\RequestStatus::FINANCE_APPROVED)
            ->with(['requester:id,name,department'])
            ->orderBy('created_at')
            ->paginate(20);

        return \App\Http\Resources\RequestResource::collection($requests);
    }

    public function createPO(CreatePORequest $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $po = $this->procurementService->createPO(
            $procurement, $request->user(), $request->validated()
        );

        return response()->json([
            'message' => 'Purchase order created.',
            'data' => $po, // PO structure is different, keeping direct for now or I can create POResource
        ], 201);
    }

    /**
     * Update PO status (ordered → shipped → delivered).
     */
    public function updatePOStatus(Request $request, int $id): JsonResponse
    {
        $request->validate(['status' => ['required', 'string', 'in:ordered,shipped,delivered']]);
        $po = PurchaseOrder::findOrFail($id);

        $updated = $this->procurementService->updatePOStatus(
            $po, $request->user(), $request->input('status')
        );

        return response()->json(['message' => 'PO status updated.', 'data' => $updated]);
    }

    /**
     * List all purchase orders.
     */
    public function listPOs(Request $request): JsonResponse
    {
        $pos = PurchaseOrder::with(['vendor', 'procurementRequest.requester:id,name', 'creator:id,name'])
            ->orderByDesc('created_at')
            ->paginate(20);

        return response()->json($pos);
    }

    public function complete(Request $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $result = $this->procurementService->complete($procurement, $request->user());

        return (new \App\Http\Resources\RequestResource($result))
            ->additional(['message' => 'Request completed.']);
    }
}

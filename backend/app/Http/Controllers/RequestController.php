<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRequestRequest;
use App\Models\AuditLog;
use App\Models\ProcurementRequest;
use App\Services\RequestService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RequestController extends Controller
{
    public function __construct(
        private RequestService $requestService,
    ) {}

    /**
     * List authenticated requester's requests (paginated).
     */
    public function index(Request $request)
    {
        $query = ProcurementRequest::where('requester_id', $request->user()->id)
            ->with(['requester:id,name,department']);

        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        $requests = $query->orderByDesc('created_at')->paginate(20);

        return \App\Http\Resources\RequestResource::collection($requests);
    }

    /**
     * Create a new request as DRAFT.
     */
    public function store(StoreRequestRequest $request)
    {
        $procurement = $this->requestService->create(
            $request->user(),
            $request->validated()
        );

        return (new \App\Http\Resources\RequestResource($procurement->load('requester:id,name,department')))
            ->additional(['message' => 'Request created as draft.']);
    }

    /**
     * View a single request's details.
     */
    public function show(Request $request, int $id)
    {
        $procurement = ProcurementRequest::with([
            'requester:id,name,email,department',
            'approvals.approver:id,name',
            'purchaseOrder.vendor',
        ])->findOrFail($id);

        $this->authorizeView($request->user(), $procurement);

        return new \App\Http\Resources\RequestResource($procurement);
    }

    /**
     * Update a DRAFT request.
     */
    public function update(StoreRequestRequest $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $this->authorizeOwner($request->user(), $procurement);

        $updated = $this->requestService->update($procurement, $request->validated());

        return (new \App\Http\Resources\RequestResource($updated->load('requester:id,name,department')))
            ->additional(['message' => 'Request updated.']);
    }

    /**
     * Submit a DRAFT request for approval.
     */
    public function submit(Request $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $this->authorizeOwner($request->user(), $procurement);

        $submitted = $this->requestService->submit($procurement, $request->user());

        return (new \App\Http\Resources\RequestResource($submitted))
            ->additional(['message' => 'Request submitted for approval.']);
    }

    /**
     * Cancel a request.
     */
    public function cancel(Request $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $this->authorizeOwner($request->user(), $procurement);

        $cancelled = $this->requestService->cancel($procurement, $request->user());

        return (new \App\Http\Resources\RequestResource($cancelled))
            ->additional(['message' => 'Request cancelled.']);
    }

    /**
     * Get audit trail for a request.
     */
    public function auditTrail(Request $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $this->authorizeView($request->user(), $procurement);

        $logs = \App\Models\AuditLog::where('request_id', $id)
            ->with(['actor:id,name'])
            ->orderBy('created_at')
            ->get();

        return \App\Http\Resources\AuditResource::collection($logs);
    }

    private function authorizeOwner($user, ProcurementRequest $req): void
    {
        if ($req->requester_id !== $user->id) {
            abort(403, 'You can only manage your own requests.');
        }
    }

    private function authorizeView($user, ProcurementRequest $req): void
    {
        // Requester can view own; other roles can view any
        if ($user->role->value === 'requester' && $req->requester_id !== $user->id) {
            abort(403, 'You can only view your own requests.');
        }
    }
}

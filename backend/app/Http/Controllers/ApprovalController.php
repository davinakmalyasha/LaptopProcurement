<?php

namespace App\Http\Controllers;

use App\Enums\RequestStatus;
use App\Http\Requests\ApprovalDecisionRequest;
use App\Models\ProcurementRequest;
use App\Services\ApprovalService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ApprovalController extends Controller
{
    public function __construct(
        private ApprovalService $approvalService,
    ) {}

    public function managerPending(Request $request)
    {
        $requests = ProcurementRequest::where('status', \App\Enums\RequestStatus::SUBMITTED)
            ->with(['requester:id,name,department'])
            ->orderBy('created_at')
            ->paginate(20);

        return \App\Http\Resources\RequestResource::collection($requests);
    }

    public function managerApprove(ApprovalDecisionRequest $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $result = $this->approvalService->managerApprove(
            $procurement, $request->user(), $request->validated()['comments'] ?? null
        );

        return (new \App\Http\Resources\RequestResource($result))
            ->additional(['message' => 'Request approved.']);
    }

    public function managerReject(ApprovalDecisionRequest $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $result = $this->approvalService->managerReject(
            $procurement, $request->user(), $request->validated()['comments'] ?? null
        );

        return (new \App\Http\Resources\RequestResource($result))
            ->additional(['message' => 'Request rejected.']);
    }

    public function managerHistory(Request $request)
    {
        $history = ProcurementRequest::whereIn('status', [
            \App\Enums\RequestStatus::MANAGER_APPROVED,
            \App\Enums\RequestStatus::MANAGER_REJECTED,
            \App\Enums\RequestStatus::FINANCE_APPROVED,
            \App\Enums\RequestStatus::FINANCE_REJECTED,
            \App\Enums\RequestStatus::PO_CREATED,
            \App\Enums\RequestStatus::ORDERED,
            \App\Enums\RequestStatus::DELIVERED,
            \App\Enums\RequestStatus::COMPLETED,
        ])->with(['requester:id,name,department'])
          ->orderByDesc('updated_at')
          ->paginate(20);

        return \App\Http\Resources\RequestResource::collection($history);
    }

    public function financePending(Request $request)
    {
        $requests = ProcurementRequest::where('status', \App\Enums\RequestStatus::MANAGER_APPROVED)
            ->with(['requester:id,name,department'])
            ->orderBy('created_at')
            ->paginate(20);

        return \App\Http\Resources\RequestResource::collection($requests);
    }

    public function financeApprove(ApprovalDecisionRequest $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $result = $this->approvalService->financeApprove(
            $procurement, $request->user(), $request->validated()['comments'] ?? null
        );

        return (new \App\Http\Resources\RequestResource($result))
            ->additional(['message' => 'Budget approved.']);
    }

    public function financeReject(ApprovalDecisionRequest $request, int $id)
    {
        $procurement = ProcurementRequest::findOrFail($id);
        $result = $this->approvalService->financeReject(
            $procurement, $request->user(), $request->validated()['comments'] ?? null
        );

        return (new \App\Http\Resources\RequestResource($result))
            ->additional(['message' => 'Budget rejected.']);
    }

    public function financeHistory(Request $request)
    {
        $history = ProcurementRequest::whereIn('status', [
            \App\Enums\RequestStatus::FINANCE_APPROVED,
            \App\Enums\RequestStatus::FINANCE_REJECTED,
            \App\Enums\RequestStatus::PO_CREATED,
            \App\Enums\RequestStatus::ORDERED,
            \App\Enums\RequestStatus::DELIVERED,
            \App\Enums\RequestStatus::COMPLETED,
        ])->with(['requester:id,name,department'])
          ->orderByDesc('updated_at')
          ->paginate(20);

        return \App\Http\Resources\RequestResource::collection($history);
    }
}

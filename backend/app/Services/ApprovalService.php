<?php

namespace App\Services;

use App\Enums\RequestStatus;
use App\Enums\Role;
use App\Models\Approval;
use App\Models\ProcurementRequest;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ApprovalService
{
    public function __construct(
        private AuditService $audit,
        private NotificationService $notification,
    ) {}

    /**
     * Manager approves a submitted request.
     */
    public function managerApprove(
        ProcurementRequest $request,
        User $manager,
        ?string $comments = null
    ): ProcurementRequest {
        $this->assertStatus($request, RequestStatus::SUBMITTED);

        return DB::transaction(function () use ($request, $manager, $comments) {
            $this->createApproval($request, $manager, 'manager', 'approved', $comments);

            $request->update(['status' => RequestStatus::MANAGER_APPROVED]);

            $this->audit->log(
                $request->id, $manager->id,
                RequestStatus::SUBMITTED->value,
                RequestStatus::MANAGER_APPROVED->value,
                $comments ?? 'Approved by manager'
            );

            $this->notifyFinance($request, $manager);
            $this->notifyRequester($request, 'approved by manager');

            return $request->fresh();
        });
    }

    /**
     * Manager rejects a submitted request.
     */
    public function managerReject(
        ProcurementRequest $request,
        User $manager,
        ?string $comments = null
    ): ProcurementRequest {
        $this->assertStatus($request, RequestStatus::SUBMITTED);

        return DB::transaction(function () use ($request, $manager, $comments) {
            $this->createApproval($request, $manager, 'manager', 'rejected', $comments);

            $request->update(['status' => RequestStatus::MANAGER_REJECTED]);

            $this->audit->log(
                $request->id, $manager->id,
                RequestStatus::SUBMITTED->value,
                RequestStatus::MANAGER_REJECTED->value,
                $comments ?? 'Rejected by manager'
            );

            $this->notifyRequester($request, 'rejected by manager');

            return $request->fresh();
        });
    }

    /**
     * Finance approves a manager-approved request.
     */
    public function financeApprove(
        ProcurementRequest $request,
        User $finance,
        ?string $comments = null
    ): ProcurementRequest {
        $this->assertStatus($request, RequestStatus::MANAGER_APPROVED);

        return DB::transaction(function () use ($request, $finance, $comments) {
            $this->createApproval($request, $finance, 'finance', 'approved', $comments);

            $request->update(['status' => RequestStatus::FINANCE_APPROVED]);

            $this->audit->log(
                $request->id, $finance->id,
                RequestStatus::MANAGER_APPROVED->value,
                RequestStatus::FINANCE_APPROVED->value,
                $comments ?? 'Budget approved by finance'
            );

            $this->notifyProcurement($request);
            $this->notifyRequester($request, 'approved by finance (budget cleared)');

            return $request->fresh();
        });
    }

    /**
     * Finance rejects a manager-approved request.
     */
    public function financeReject(
        ProcurementRequest $request,
        User $finance,
        ?string $comments = null
    ): ProcurementRequest {
        $this->assertStatus($request, RequestStatus::MANAGER_APPROVED);

        return DB::transaction(function () use ($request, $finance, $comments) {
            $this->createApproval($request, $finance, 'finance', 'rejected', $comments);

            $request->update(['status' => RequestStatus::FINANCE_REJECTED]);

            $this->audit->log(
                $request->id, $finance->id,
                RequestStatus::MANAGER_APPROVED->value,
                RequestStatus::FINANCE_REJECTED->value,
                $comments ?? 'Budget rejected by finance'
            );

            $this->notifyRequester($request, 'rejected by finance (budget issue)');

            return $request->fresh();
        });
    }

    private function createApproval(
        ProcurementRequest $request,
        User $approver,
        string $role,
        string $decision,
        ?string $comments
    ): Approval {
        return Approval::create([
            'request_id' => $request->id,
            'approver_id' => $approver->id,
            'role' => $role,
            'decision' => $decision,
            'comments' => $comments,
            'decided_at' => now(),
        ]);
    }

    private function assertStatus(ProcurementRequest $request, RequestStatus $expected): void
    {
        if ($request->status !== $expected) {
            throw new \App\Exceptions\InvalidStatusTransitionException($request->status->value, $expected->value);
        }
    }

    private function notifyRequester(ProcurementRequest $request, string $action): void
    {
        $this->notification->notify(
            $request->requester_id,
            "Your laptop request #{$request->id} has been {$action}.",
            $request->id
        );
    }

    private function notifyFinance(ProcurementRequest $request, User $manager): void
    {
        $financeIds = User::where('role', Role::FINANCE)->pluck('id')->toArray();
        $this->notification->notifyMany(
            $financeIds,
            "Request #{$request->id} approved by {$manager->name}, pending budget review.",
            $request->id
        );
    }

    private function notifyProcurement(ProcurementRequest $request): void
    {
        $procIds = User::where('role', Role::PROCUREMENT)->pluck('id')->toArray();
        $this->notification->notifyMany(
            $procIds,
            "Request #{$request->id} fully approved, ready for purchase order.",
            $request->id
        );
    }
}

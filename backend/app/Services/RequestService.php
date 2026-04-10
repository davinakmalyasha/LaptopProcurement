<?php

namespace App\Services;

use App\Enums\RequestStatus;
use App\Enums\Role;
use App\Models\ProcurementRequest;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class RequestService
{
    public function __construct(
        private AuditService $audit,
        private NotificationService $notification,
    ) {}

    /**
     * Create a new procurement request as DRAFT.
     */
    public function create(User $requester, array $data): ProcurementRequest
    {
        return DB::transaction(function () use ($requester, $data) {
            $request = ProcurementRequest::create([
                'requester_id' => $requester->id,
                ...$data,
                'status' => RequestStatus::DRAFT,
            ]);

            $this->audit->log(
                $request->id,
                $requester->id,
                null,
                RequestStatus::DRAFT->value,
                'Request created'
            );

            return $request;
        });
    }

    /**
     * Update a DRAFT request's fields.
     */
    public function update(ProcurementRequest $request, array $data): ProcurementRequest
    {
        $this->assertStatus($request, RequestStatus::DRAFT);
        $request->update($data);
        return $request->fresh();
    }

    /**
     * Submit a DRAFT request for approval.
     */
    public function submit(ProcurementRequest $request, User $actor): ProcurementRequest
    {
        $this->assertStatus($request, RequestStatus::DRAFT);

        return DB::transaction(function () use ($request, $actor) {
            $request->update([
                'status' => RequestStatus::SUBMITTED,
                'submitted_at' => now(),
            ]);

            $this->audit->log(
                $request->id,
                $actor->id,
                RequestStatus::DRAFT->value,
                RequestStatus::SUBMITTED->value,
                'Request submitted for approval'
            );

            $this->notifyManagers($request, $actor);

            return $request->fresh();
        });
    }

    /**
     * Cancel a request (only pre-PO statuses).
     */
    public function cancel(ProcurementRequest $request, User $actor): ProcurementRequest
    {
        $cancellable = [
            RequestStatus::DRAFT,
            RequestStatus::SUBMITTED,
            RequestStatus::MANAGER_APPROVED,
            RequestStatus::MANAGER_REJECTED,
            RequestStatus::FINANCE_REJECTED,
        ];

        if (!in_array($request->status, $cancellable)) {
            throw new \App\Exceptions\ProcurementException("This request cannot be cancelled in status: {$request->status->value}");
        }

        return DB::transaction(function () use ($request, $actor) {
            $oldStatus = $request->status->value;
            $request->update(['status' => RequestStatus::CANCELLED]);

            $this->audit->log(
                $request->id,
                $actor->id,
                $oldStatus,
                RequestStatus::CANCELLED->value,
                'Request cancelled'
            );

            return $request->fresh();
        });
    }

    private function assertStatus(ProcurementRequest $request, RequestStatus $expected): void
    {
        if ($request->status !== $expected) {
            throw new \App\Exceptions\InvalidStatusTransitionException($request->status->value, $expected->value);
        }
    }

    private function notifyManagers(ProcurementRequest $request, User $requester): void
    {
        $managerIds = User::where('role', Role::MANAGER)
            ->where('department', $requester->department)
            ->pluck('id')
            ->toArray();

        $this->notification->notifyMany(
            $managerIds,
            "New laptop request from {$requester->name}",
            $request->id
        );
    }
}

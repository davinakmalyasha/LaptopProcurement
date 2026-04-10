<?php

namespace App\Services;

use App\Enums\POStatus;
use App\Enums\RequestStatus;
use App\Models\ProcurementRequest;
use App\Models\PurchaseOrder;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ProcurementService
{
    public function __construct(
        private AuditService $audit,
        private NotificationService $notification,
    ) {}

    /**
     * Create a Purchase Order for a finance-approved request.
     */
    public function createPO(
        ProcurementRequest $request,
        User $creator,
        array $data
    ): PurchaseOrder {
        if ($request->status !== RequestStatus::FINANCE_APPROVED) {
            throw new \App\Exceptions\InvalidStatusTransitionException($request->status->value, RequestStatus::FINANCE_APPROVED->value);
        }

        return DB::transaction(function () use ($request, $creator, $data) {
            $po = PurchaseOrder::create([
                'request_id' => $request->id,
                'vendor_id' => $data['vendor_id'],
                'po_number' => $this->generatePONumber(),
                'total_cost' => $data['total_cost'],
                'status' => POStatus::CREATED,
                'created_by' => $creator->id,
            ]);

            $request->update([
                'status' => RequestStatus::PO_CREATED,
                'estimated_cost' => $data['total_cost'],
            ]);

            $this->audit->log(
                $request->id, $creator->id,
                RequestStatus::FINANCE_APPROVED->value,
                RequestStatus::PO_CREATED->value,
                "PO {$po->po_number} created"
            );

            $this->notification->notify(
                $request->requester_id,
                "Purchase order {$po->po_number} created for your request #{$request->id}.",
                $request->id
            );

            return $po->load('vendor');
        });
    }

    /**
     * Update PO status (ordered → shipped → delivered).
     */
    public function updatePOStatus(PurchaseOrder $po, User $actor, string $newStatus): PurchaseOrder
    {
        $allowed = $this->getAllowedTransitions($po->status);

        if (!in_array($newStatus, $allowed)) {
            throw new \App\Exceptions\ProcurementException("Cannot transition PO from {$po->status->value} to {$newStatus}.");
        }

        return DB::transaction(function () use ($po, $actor, $newStatus) {
            $oldPoStatus = $po->status->value;
            $po->update(['status' => $newStatus]);

            $requestStatus = match ($newStatus) {
                'ordered' => RequestStatus::ORDERED,
                'delivered' => RequestStatus::DELIVERED,
                default => null,
            };

            if ($requestStatus) {
                $po->procurementRequest->update(['status' => $requestStatus]);

                $this->audit->log(
                    $po->request_id, $actor->id,
                    $oldPoStatus, $newStatus,
                    "PO {$po->po_number} status → {$newStatus}"
                );

                $this->notification->notify(
                    $po->procurementRequest->requester_id,
                    "Your order {$po->po_number} is now: {$newStatus}.",
                    $po->request_id
                );
            }

            return $po->fresh(['vendor', 'procurementRequest']);
        });
    }

    /**
     * Mark request as completed (after delivery).
     */
    public function complete(ProcurementRequest $request, User $actor): ProcurementRequest
    {
        if ($request->status !== RequestStatus::DELIVERED) {
            throw new \App\Exceptions\InvalidStatusTransitionException($request->status->value, RequestStatus::DELIVERED->value);
        }

        return DB::transaction(function () use ($request, $actor) {
            $request->update([
                'status' => RequestStatus::COMPLETED,
                'completed_at' => now(),
            ]);

            $this->audit->log(
                $request->id, $actor->id,
                RequestStatus::DELIVERED->value,
                RequestStatus::COMPLETED->value,
                'Delivery confirmed, request completed'
            );

            $this->notification->notify(
                $request->requester_id,
                "Your laptop request #{$request->id} is completed! 🎉",
                $request->id
            );

            return $request->fresh();
        });
    }

    private function generatePONumber(): string
    {
        $prefix = 'PO-' . date('Ym') . '-';
        $last = PurchaseOrder::where('po_number', 'like', $prefix . '%')
            ->orderByDesc('id')
            ->value('po_number');

        $seq = $last ? (int) substr($last, -4) + 1 : 1;
        return $prefix . str_pad($seq, 4, '0', STR_PAD_LEFT);
    }

    private function getAllowedTransitions(POStatus $current): array
    {
        return match ($current) {
            POStatus::CREATED => ['ordered'],
            POStatus::ORDERED => ['shipped'],
            POStatus::SHIPPED => ['delivered'],
            POStatus::DELIVERED => [],
        };
    }
}

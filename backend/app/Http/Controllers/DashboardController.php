<?php

namespace App\Http\Controllers;

use App\Enums\RequestStatus;
use App\Enums\Role;
use App\Models\ProcurementRequest;
use App\Models\PurchaseOrder;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = match ($user->role) {
            Role::REQUESTER => $this->requesterDashboard($user),
            Role::MANAGER => $this->managerDashboard(),
            Role::FINANCE => $this->financeDashboard(),
            Role::PROCUREMENT => $this->procurementDashboard(),
        };

        return response()->json(['data' => $data]);
    }

    private function requesterDashboard(User $user): array
    {
        $requests = ProcurementRequest::where('requester_id', $user->id);

        return [
            'total' => (clone $requests)->count(),
            'draft' => (clone $requests)->where('status', RequestStatus::DRAFT)->count(),
            'submitted' => (clone $requests)->where('status', RequestStatus::SUBMITTED)->count(),
            'approved' => (clone $requests)->whereIn('status', [
                RequestStatus::MANAGER_APPROVED, RequestStatus::FINANCE_APPROVED,
            ])->count(),
            'completed' => (clone $requests)->where('status', RequestStatus::COMPLETED)->count(),
            'recent' => ProcurementRequest::where('requester_id', $user->id)
                ->orderByDesc('updated_at')
                ->limit(5)
                ->get(),
        ];
    }

    private function managerDashboard(): array
    {
        return [
            'pending' => ProcurementRequest::where('status', RequestStatus::SUBMITTED)->count(),
            'approved_today' => ProcurementRequest::where('status', RequestStatus::MANAGER_APPROVED)
                ->whereDate('updated_at', today())->count(),
            'total_approved' => ProcurementRequest::whereIn('status', [
                RequestStatus::MANAGER_APPROVED, RequestStatus::FINANCE_APPROVED,
                RequestStatus::PO_CREATED, RequestStatus::ORDERED,
                RequestStatus::DELIVERED, RequestStatus::COMPLETED,
            ])->count(),
            'total_rejected' => ProcurementRequest::where('status', RequestStatus::MANAGER_REJECTED)->count(),
            'recent_pending' => ProcurementRequest::where('status', RequestStatus::SUBMITTED)
                ->with('requester:id,name,department')
                ->orderBy('created_at')
                ->limit(5)
                ->get(),
        ];
    }

    private function financeDashboard(): array
    {
        return [
            'pending' => ProcurementRequest::where('status', RequestStatus::MANAGER_APPROVED)->count(),
            'approved' => ProcurementRequest::whereIn('status', [
                RequestStatus::FINANCE_APPROVED, RequestStatus::PO_CREATED,
                RequestStatus::ORDERED, RequestStatus::DELIVERED,
                RequestStatus::COMPLETED,
            ])->count(),
            'rejected' => ProcurementRequest::where('status', RequestStatus::FINANCE_REJECTED)->count(),
            'total_cost' => PurchaseOrder::sum('total_cost'),
            'recent_pending' => ProcurementRequest::where('status', RequestStatus::MANAGER_APPROVED)
                ->with('requester:id,name,department')
                ->orderBy('created_at')
                ->limit(5)
                ->get(),
        ];
    }

    private function procurementDashboard(): array
    {
        return [
            'pending_po' => ProcurementRequest::where('status', RequestStatus::FINANCE_APPROVED)->count(),
            'active_orders' => PurchaseOrder::whereIn('status', ['created', 'ordered', 'shipped'])->count(),
            'delivered' => PurchaseOrder::where('status', 'delivered')->count(),
            'total_spent' => PurchaseOrder::sum('total_cost'),
            'recent_pos' => PurchaseOrder::with(['vendor', 'procurementRequest.requester:id,name'])
                ->orderByDesc('created_at')
                ->limit(5)
                ->get(),
        ];
    }
}

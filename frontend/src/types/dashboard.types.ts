export interface DashboardSummaryCard {
    label: string;
    value: number | string;
    color?: string;
}

export interface RequesterDashboardData {
    summary: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
    };
    recent_requests: import('./request.types').ProcurementRequest[];
}

export interface ManagerDashboardData {
    summary: {
        pending_review: number;
        approved_month: number;
        rejected_month: number;
    };
    pending_queue: import('./request.types').ProcurementRequest[];
}

export interface FinanceDashboardData {
    summary: {
        pending_budget: number;
        budget_utilized: number;
        approved_month: number;
    };
    pending_queue: import('./request.types').ProcurementRequest[];
    budget_by_department: {
        department: string;
        total_budget: number;
        used_budget: number;
    }[];
}

export interface ProcurementDashboardData {
    summary: {
        pending_po: number;
        active_orders: number;
        delivered_month: number;
    };
    pending_queue: import('./request.types').ProcurementRequest[];
    active_pos: import('./procurement.types').PurchaseOrder[];
}

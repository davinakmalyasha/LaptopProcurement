export type RequestStatus =
    | 'draft'
    | 'submitted'
    | 'manager_approved'
    | 'manager_rejected'
    | 'finance_approved'
    | 'finance_rejected'
    | 'po_created'
    | 'ordered'
    | 'delivered'
    | 'completed'
    | 'cancelled';

export type Urgency = 'low' | 'medium' | 'high' | 'critical';

export interface ProcurementRequest {
    id: number;
    requester_id: number;
    laptop_brand: string;
    laptop_model: string;
    processor: string;
    ram_gb: number;
    storage_gb: number;
    purpose: string;
    urgency: Urgency;
    notes: string | null;
    status: RequestStatus;
    cost_center: string | null;
    estimated_cost: number | null;
    submitted_at: string | null;
    completed_at: string | null;
    created_at: string;
    updated_at: string;
    requester?: {
        id: number;
        name: string;
        department: string;
    };
}

export interface CreateRequestPayload {
    laptop_brand: string;
    laptop_model: string;
    processor: string;
    ram_gb: number;
    storage_gb: number;
    purpose: string;
    urgency: Urgency;
    notes?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

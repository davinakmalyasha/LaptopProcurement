export type POStatus = 'created' | 'ordered' | 'shipped' | 'delivered';

export interface Vendor {
    id: number;
    name: string;
    contact_person: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    rating: number;
    is_active: boolean;
}

export interface PurchaseOrder {
    id: number;
    request_id: number;
    vendor_id: number;
    po_number: string;
    total_cost: number;
    status: POStatus;
    created_by: number;
    created_at: string;
    updated_at: string;
    vendor?: Vendor;
}

export interface Approval {
    id: number;
    request_id: number;
    approver_id: number;
    role: 'manager' | 'finance';
    decision: 'approved' | 'rejected';
    comments: string | null;
    decided_at: string;
    approver?: {
        id: number;
        name: string;
    };
}

export interface AuditLogEntry {
    id: number;
    request_id: number;
    actor_id: number;
    action: string;
    old_status: string | null;
    new_status: string;
    comments: string | null;
    created_at: string;
    actor?: {
        id: number;
        name: string;
    };
}

export interface AppNotification {
    id: number;
    user_id: number;
    request_id: number | null;
    message: string;
    read_at: string | null;
    created_at: string;
}

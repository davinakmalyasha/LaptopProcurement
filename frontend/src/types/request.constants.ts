import type { RequestStatus } from '../types/request.types';

/**
 * Maps request status to human-readable labels.
 */
export const STATUS_LABELS: Record<RequestStatus, string> = {
    draft: 'Draft',
    submitted: 'Submitted',
    manager_approved: 'Manager Approved',
    manager_rejected: 'Manager Rejected',
    finance_approved: 'Finance Approved',
    finance_rejected: 'Finance Rejected',
    po_created: 'PO Created',
    ordered: 'Ordered',
    delivered: 'Delivered',
    completed: 'Completed',
    cancelled: 'Cancelled',
};

/**
 * Brand options for the request form.
 */
export const BRAND_OPTIONS = ['Lenovo', 'HP', 'Dell', 'Asus', 'Apple'];

/**
 * Processor options for the request form.
 */
export const PROCESSOR_OPTIONS = ['i5', 'i7', 'i9', 'Ryzen 5', 'Ryzen 7', 'M-series'];

/**
 * RAM options in GB.
 */
export const RAM_OPTIONS = [8, 16, 32, 64];

/**
 * Storage options in GB.
 */
export const STORAGE_OPTIONS = [256, 512, 1024];

/**
 * Urgency options.
 */
export const URGENCY_OPTIONS = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' },
];

/**
 * Format storage display (e.g., 1024 → "1 TB").
 */
export function formatStorage(gb: number): string {
    return gb >= 1024 ? `${gb / 1024} TB` : `${gb} GB`;
}

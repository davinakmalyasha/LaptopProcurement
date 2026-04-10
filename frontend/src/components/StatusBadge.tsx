import type { RequestStatus } from '../types/request.types';

interface StatusBadgeProps {
    status: RequestStatus;
}

const STATUS_LABELS: Record<RequestStatus, string> = {
    draft: 'Draft',
    submitted: 'Submitted',
    manager_approved: 'Approved',
    manager_rejected: 'Rejected',
    finance_approved: 'Budget OK',
    finance_rejected: 'Budget Rejected',
    po_created: 'PO Created',
    ordered: 'Ordered',
    delivered: 'Delivered',
    completed: 'Completed',
    cancelled: 'Cancelled',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
    return (
        <span className={`status-badge status-badge--${status}`}>
            {STATUS_LABELS[status]}
        </span>
    );
}

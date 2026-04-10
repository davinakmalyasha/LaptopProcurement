import { useState, useEffect } from 'react';
import { fetchPurchaseOrders, updatePOStatus, completeRequest } from '../../services/procurement.service';
import type { PurchaseOrder } from '../../types/procurement.types';
import type { PaginatedResponse } from '../../types/request.types';
import './ProcurementPage.css';

const PO_STATUS_LABELS: Record<string, string> = {
    created: 'Created', ordered: 'Ordered', shipped: 'Shipped', delivered: 'Delivered',
};

const PO_STATUS_COLORS: Record<string, string> = {
    created: '#D97706', ordered: '#3B82F6', shipped: '#0891B2', delivered: '#059669',
};

export default function POListPage() {
    const [data, setData] = useState<PaginatedResponse<PurchaseOrder> | null>(null);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        const result = await fetchPurchaseOrders();
        setData(result);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const handleStatusUpdate = async (poId: number, newStatus: string) => {
        await updatePOStatus(poId, newStatus);
        load();
    };

    const handleComplete = async (requestId: number) => {
        if (!confirm('Confirm delivery received and complete this request?')) return;
        await completeRequest(requestId);
        load();
    };

    if (loading) return <p className="approval-queue__loading">Loading...</p>;

    return (
        <div className="procurement-page">
            <h2>Purchase Orders</h2>

            {data && data.data.length === 0 ? (
                <div className="card approval-queue__empty"><p>No purchase orders yet.</p></div>
            ) : (
                <div className="card">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>PO Number</th>
                                <th>Request</th>
                                <th>Vendor</th>
                                <th>Cost</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data?.data.map((po) => (
                                <PORow key={po.id} po={po}
                                    onStatusUpdate={handleStatusUpdate}
                                    onComplete={handleComplete} />
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

function PORow({ po, onStatusUpdate, onComplete }: {
    po: PurchaseOrder;
    onStatusUpdate: (poId: number, status: string) => void;
    onComplete: (requestId: number) => void;
}) {
    const nextStatus = getNextStatus(po.status);

    return (
        <tr>
            <td><strong>{po.po_number}</strong></td>
            <td>#{po.request_id}</td>
            <td>{po.vendor?.name || '—'}</td>
            <td>Rp {Number(po.total_cost).toLocaleString('id-ID')}</td>
            <td>
                <span className="po-status" style={{ color: PO_STATUS_COLORS[po.status] || '#666' }}>
                    ● {PO_STATUS_LABELS[po.status] || po.status}
                </span>
            </td>
            <td className="request-list__actions">
                {nextStatus && (
                    <button className="btn btn--primary btn--sm"
                        onClick={() => onStatusUpdate(po.id, nextStatus)}>
                        Mark {PO_STATUS_LABELS[nextStatus]}
                    </button>
                )}
                {po.status === 'delivered' && (
                    <button className="btn btn--success btn--sm"
                        onClick={() => onComplete(po.request_id)}>
                        Complete
                    </button>
                )}
            </td>
        </tr>
    );
}

function getNextStatus(current: string): string | null {
    const transitions: Record<string, string> = {
        created: 'ordered', ordered: 'shipped', shipped: 'delivered',
    };
    return transitions[current] || null;
}

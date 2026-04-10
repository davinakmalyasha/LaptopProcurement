import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchMyRequests, cancelRequest } from '../../services/request.service';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import type { ProcurementRequest, PaginatedResponse } from '../../types/request.types';
import './RequestList.css';

export default function RequestList() {
    const navigate = useNavigate();
    const [data, setData] = useState<PaginatedResponse<ProcurementRequest> | null>(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);

    const load = async (p: number) => {
        setLoading(true);
        try {
            const result = await fetchMyRequests(p);
            setData(result);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(page); }, [page]);

    const handleCancel = async (id: number) => {
        if (!confirm('Cancel this request?')) return;
        await cancelRequest(id);
        load(page);
    };

    return (
        <div className="request-list">
            <div className="request-list__header">
                <h2>My Requests</h2>
                <button className="btn btn--primary" onClick={() => navigate('/dashboard/requests/new')}>
                    + New Request
                </button>
            </div>

            {loading && <p className="request-list__loading">Loading...</p>}

            {!loading && data && data.data.length === 0 && (
                <div className="request-list__empty card">
                    <p>No requests yet. Create your first laptop request!</p>
                </div>
            )}

            {!loading && data && data.data.length > 0 && (
                <>
                    <div className="card">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th><th>Laptop</th><th>Specs</th>
                                    <th>Urgency</th><th>Status</th><th>Date</th><th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.data.map((req) => (
                                    <RequestRow key={req.id} request={req}
                                        onView={() => navigate(`/dashboard/requests/${req.id}`)}
                                        onEdit={() => navigate(`/dashboard/requests/${req.id}/edit`)}
                                        onCancel={() => handleCancel(req.id)} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <Pagination current={data.current_page} last={data.last_page} onChange={setPage} />
                </>
            )}
        </div>
    );
}

function RequestRow({ request: r, onView, onEdit, onCancel }: {
    request: ProcurementRequest; onView: () => void;
    onEdit: () => void; onCancel: () => void;
}) {
    const isDraft = r.status === 'draft';
    const isCancellable = ['draft', 'submitted', 'manager_rejected', 'finance_rejected'].includes(r.status);

    return (
        <tr>
            <td>#{r.id}</td>
            <td>{r.laptop_brand} {r.laptop_model}</td>
            <td>{r.processor} / {r.ram_gb}GB / {r.storage_gb >= 1024 ? `${r.storage_gb/1024}TB` : `${r.storage_gb}GB`}</td>
            <td><span className={`urgency-badge urgency-badge--${r.urgency}`}>{r.urgency}</span></td>
            <td><StatusBadge status={r.status} /></td>
            <td>{new Date(r.created_at).toLocaleDateString()}</td>
            <td className="request-list__actions">
                <button className="btn btn--outline btn--sm" onClick={onView}>View</button>
                {isDraft && <button className="btn btn--primary btn--sm" onClick={onEdit}>Edit</button>}
                {isCancellable && <button className="btn btn--danger btn--sm" onClick={onCancel}>Cancel</button>}
            </td>
        </tr>
    );
}

import { useState, useEffect } from 'react';
import { fetchManagerPending, managerApprove, managerReject } from '../../services/approval.service';
import ApprovalModal from '../../components/ApprovalModal';
import StatusBadge from '../../components/StatusBadge';
import type { ProcurementRequest, PaginatedResponse } from '../../types/request.types';
import './ApprovalQueue.css';

export default function ManagerApprovalPage() {
    const [data, setData] = useState<PaginatedResponse<ProcurementRequest> | null>(null);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState<{ id: number; action: 'approve' | 'reject' } | null>(null);

    const load = async () => {
        setLoading(true);
        const result = await fetchManagerPending();
        setData(result);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const handleAction = async (id: number, comments?: string) => {
        if (modal?.action === 'approve') {
            await managerApprove(id, comments);
        } else {
            await managerReject(id, comments);
        }
        setModal(null);
        load();
    };

    return (
        <div className="approval-queue">
            <h2>Pending Approvals</h2>
            <p className="approval-queue__subtitle">Requests awaiting your approval</p>

            {loading && <p className="approval-queue__loading">Loading...</p>}

            {!loading && data && data.data.length === 0 && (
                <div className="card approval-queue__empty">
                    <p>No pending requests. All caught up! ✅</p>
                </div>
            )}

            {!loading && data && data.data.length > 0 && (
                <div className="approval-queue__grid">
                    {data.data.map((req) => (
                        <ApprovalCard key={req.id} request={req}
                            onApprove={() => setModal({ id: req.id, action: 'approve' })}
                            onReject={() => setModal({ id: req.id, action: 'reject' })} />
                    ))}
                </div>
            )}

            {modal && (
                <ApprovalModal
                    requestId={modal.id}
                    action={modal.action}
                    onConfirm={handleAction}
                    onClose={() => setModal(null)}
                />
            )}
        </div>
    );
}

function ApprovalCard({ request: r, onApprove, onReject }: {
    request: ProcurementRequest; onApprove: () => void; onReject: () => void;
}) {
    return (
        <div className="card approval-card">
            <div className="approval-card__header">
                <span className="approval-card__id">#{r.id}</span>
                <StatusBadge status={r.status} />
            </div>
            <h3 className="approval-card__laptop">{r.laptop_brand} {r.laptop_model}</h3>
            <div className="approval-card__specs">
                <span>{r.processor}</span>
                <span>{r.ram_gb} GB RAM</span>
                <span>{r.storage_gb >= 1024 ? `${r.storage_gb/1024} TB` : `${r.storage_gb} GB`} SSD</span>
            </div>
            <p className="approval-card__requester">
                <strong>{r.requester?.name}</strong> · {r.requester?.department}
            </p>
            <p className="approval-card__purpose">{r.purpose}</p>
            <div className="approval-card__urgency">
                <span className={`urgency-badge urgency-badge--${r.urgency}`}>{r.urgency}</span>
                <span className="approval-card__date">{new Date(r.created_at).toLocaleDateString()}</span>
            </div>
            <div className="approval-card__actions">
                <button className="btn btn--danger" onClick={onReject}>Reject</button>
                <button className="btn btn--success" onClick={onApprove}>Approve</button>
            </div>
        </div>
    );
}

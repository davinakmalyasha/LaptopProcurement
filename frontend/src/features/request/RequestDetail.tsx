import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchRequest, submitRequest, cancelRequest, fetchAuditTrail } from '../../services/request.service';
import StatusBadge from '../../components/StatusBadge';
import type { ProcurementRequest } from '../../types/request.types';
import type { AuditLogEntry } from '../../types/procurement.types';
import AuditTimeline from '../../components/AuditTimeline';
import './RequestDetail.css';

export default function RequestDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [request, setRequest] = useState<ProcurementRequest | null>(null);
    const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        const load = async () => {
            setLoading(true);
            try {
                const [req, logs] = await Promise.all([
                    fetchRequest(Number(id)),
                    fetchAuditTrail(Number(id)),
                ]);
                setRequest(req);
                setAuditLog(logs);
            } catch (error) {
                console.error('Failed to load request details', error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    if (loading) return <p className="loading-screen">Loading...</p>;
    if (!request) return <p>Request not found.</p>;

    const isDraft = request.status === 'draft';
    const isCancellable = ['draft', 'submitted'].includes(request.status);

    const handleSubmit = async () => {
        await submitRequest(request.id);
        navigate('/dashboard/requests');
    };

    const handleCancel = async () => {
        if (!confirm('Cancel this request?')) return;
        await cancelRequest(request.id);
        navigate('/dashboard/requests');
    };

    return (
        <div className="request-detail">
            <div className="request-detail__header">
                <div>
                    <h2>Request #{request.id}</h2>
                    <StatusBadge status={request.status} />
                </div>
                <div className="request-detail__actions">
                    <button className="btn btn--outline" onClick={() => navigate('/dashboard/requests')}>Back</button>
                    {isDraft && <button className="btn btn--primary" onClick={() => navigate(`/dashboard/requests/${id}/edit`)}>Edit</button>}
                    {isDraft && <button className="btn btn--success" onClick={handleSubmit}>Submit</button>}
                    {isCancellable && <button className="btn btn--danger" onClick={handleCancel}>Cancel</button>}
                </div>
            </div>

            <div className="request-detail__grid">
                <InfoCard label="Laptop" value={`${request.laptop_brand} ${request.laptop_model}`} />
                <InfoCard label="Processor" value={request.processor} />
                <InfoCard label="RAM" value={`${request.ram_gb} GB`} />
                <InfoCard label="Storage" value={request.storage_gb >= 1024 ? `${request.storage_gb/1024} TB` : `${request.storage_gb} GB`} />
                <InfoCard label="Urgency" value={request.urgency} />
                <InfoCard label="Created" value={new Date(request.created_at).toLocaleDateString()} />
            </div>

            <div className="card request-detail__purpose">
                <h3>Purpose / Justification</h3>
                <p>{request.purpose}</p>
                {request.notes && (<><h3>Notes</h3><p>{request.notes}</p></>)}
            </div>

            <AuditTimeline entries={auditLog} />
        </div>
    );
}

function InfoCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="card summary-card">
            <span className="summary-card__label">{label}</span>
            <span className="summary-card__value" style={{ fontSize: 'var(--font-size-lg)' }}>{value}</span>
        </div>
    );
}

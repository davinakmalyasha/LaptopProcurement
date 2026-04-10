import { useState, useEffect } from 'react';
import { fetchProcurementPending, fetchVendors, createPurchaseOrder } from '../../services/procurement.service';
import StatusBadge from '../../components/StatusBadge';
import type { ProcurementRequest } from '../../types/request.types';
import type { Vendor } from '../../types/procurement.types';
import './ProcurementPage.css';

export default function ProcurementPendingPage() {
    const [requests, setRequests] = useState<ProcurementRequest[]>([]);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);
    const [poModal, setPOModal] = useState<number | null>(null);

    const load = async () => {
        setLoading(true);
        const [reqData, vendorData] = await Promise.all([
            fetchProcurementPending(), fetchVendors()
        ]);
        setRequests(reqData.data);
        setVendors(vendorData);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    return (
        <div className="procurement-page">
            <h2>Pending Purchase Orders</h2>
            <p className="procurement-page__subtitle">Finance-approved requests ready for ordering</p>

            {loading && <p className="approval-queue__loading">Loading...</p>}

            {!loading && requests.length === 0 && (
                <div className="card approval-queue__empty"><p>No pending requests. ✅</p></div>
            )}

            {!loading && requests.length > 0 && (
                <div className="procurement-grid">
                    {requests.map((req) => (
                        <PendingCard key={req.id} request={req}
                            onCreatePO={() => setPOModal(req.id)} />
                    ))}
                </div>
            )}

            {poModal && (
                <CreatePOModal requestId={poModal} vendors={vendors}
                    onSubmit={async (vendorId, cost) => {
                        await createPurchaseOrder(poModal, { vendor_id: vendorId, total_cost: cost });
                        setPOModal(null);
                        load();
                    }}
                    onClose={() => setPOModal(null)} />
            )}
        </div>
    );
}

function PendingCard({ request: r, onCreatePO }: {
    request: ProcurementRequest; onCreatePO: () => void;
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
                <span>{r.storage_gb >= 1024 ? `${r.storage_gb/1024} TB` : `${r.storage_gb} GB`}</span>
            </div>
            <p className="approval-card__requester">
                <strong>{r.requester?.name}</strong> · {r.requester?.department}
            </p>
            <div className="approval-card__actions">
                <button className="btn btn--primary" onClick={onCreatePO} style={{ flex: 1 }}>
                    Create Purchase Order
                </button>
            </div>
        </div>
    );
}

function CreatePOModal({ requestId, vendors, onSubmit, onClose }: {
    requestId: number; vendors: Vendor[];
    onSubmit: (vendorId: number, cost: number) => Promise<void>;
    onClose: () => void;
}) {
    const [vendorId, setVendorId] = useState<number>(0);
    const [cost, setCost] = useState('');
    const [saving, setSaving] = useState(false);

    const handleSubmit = async () => {
        if (!vendorId || !cost) return;
        setSaving(true);
        await onSubmit(vendorId, Number(cost));
        setSaving(false);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card card" onClick={(e) => e.stopPropagation()}>
                <h3>Create PO for Request #{requestId}</h3>
                <div className="form-group">
                    <label>Vendor</label>
                    <select className="form-input" value={vendorId}
                        onChange={(e) => setVendorId(Number(e.target.value))}>
                        <option value={0}>Select vendor...</option>
                        {vendors.map((v) => (
                            <option key={v.id} value={v.id}>{v.name} (★{v.rating})</option>
                        ))}
                    </select>
                </div>
                <div className="form-group">
                    <label>Total Cost (Rp)</label>
                    <input className="form-input" type="number" value={cost}
                        onChange={(e) => setCost(e.target.value)} placeholder="15000000" />
                </div>
                <div className="modal-actions">
                    <button className="btn btn--outline" onClick={onClose}>Cancel</button>
                    <button className="btn btn--primary" onClick={handleSubmit}
                        disabled={saving || !vendorId || !cost}>
                        {saving ? 'Creating...' : 'Create PO'}
                    </button>
                </div>
            </div>
        </div>
    );
}

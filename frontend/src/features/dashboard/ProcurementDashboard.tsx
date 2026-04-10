import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchDashboard } from '../../services/dashboard.service';
import type { PurchaseOrder } from '../../types/procurement.types';
import '../dashboard/DashboardHome.css';

interface ProcurementData {
    pending_po: number;
    active_orders: number;
    delivered: number;
    total_spent: number;
    recent_pos: PurchaseOrder[];
}

export default function ProcurementDashboard() {
    const navigate = useNavigate();
    const [data, setData] = useState<ProcurementData | null>(null);

    useEffect(() => {
        fetchDashboard().then((d) => setData(d as unknown as ProcurementData));
    }, []);

    if (!data) return <p className="approval-queue__loading">Loading...</p>;

    return (
        <div className="dashboard-home">
            <h2>Procurement Dashboard</h2>
            <div className="dashboard-actions">
                <button className="btn btn--primary" onClick={() => navigate('/dashboard/procurement')}>
                    Pending POs ({data.pending_po})
                </button>
                <button className="btn btn--outline" onClick={() => navigate('/dashboard/procurement/orders')}>
                    All Orders
                </button>
                <button className="btn btn--outline" onClick={() => navigate('/dashboard/procurement/vendors')}>
                    Manage Vendors
                </button>
            </div>

            <div className="stats-grid">
                <StatCard value={data.pending_po} label="Pending PO" accent="amber" />
                <StatCard value={data.active_orders} label="Active Orders" accent="blue" />
                <StatCard value={data.delivered} label="Delivered" accent="green" />
                <StatCard
                    value={`Rp ${Number(data.total_spent).toLocaleString('id-ID')}`}
                    label="Total Spent" accent="purple" isText />
            </div>

            {data.recent_pos.length > 0 && (
                <div className="dashboard-section">
                    <h3>Recent Purchase Orders</h3>
                    <div className="card">
                        <table className="data-table">
                            <thead><tr><th>PO</th><th>Vendor</th><th>Cost</th><th>Status</th></tr></thead>
                            <tbody>
                                {data.recent_pos.map((po) => (
                                    <tr key={po.id}>
                                        <td><strong>{po.po_number}</strong></td>
                                        <td>{po.vendor?.name || '—'}</td>
                                        <td>Rp {Number(po.total_cost).toLocaleString('id-ID')}</td>
                                        <td><span className="po-status" style={{
                                            color: po.status === 'delivered' ? '#059669' : '#3B82F6'
                                        }}>● {po.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({ value, label, accent, isText }: {
    value: number | string; label: string; accent: string; isText?: boolean;
}) {
    return (
        <div className={`card stat-card stat-card--${accent}`}>
            <span className="stat-card__value" style={isText ? { fontSize: '1.25rem' } : undefined}>
                {value}
            </span>
            <span className="stat-card__label">{label}</span>
        </div>
    );
}

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchDashboard } from '../../services/dashboard.service';
import StatusBadge from '../../components/StatusBadge';
import type { ProcurementRequest } from '../../types/request.types';
import '../dashboard/DashboardHome.css';

interface ManagerData {
    pending: number;
    approved_today: number;
    total_approved: number;
    total_rejected: number;
    recent_pending: ProcurementRequest[];
}

export default function ManagerDashboard() {
    const navigate = useNavigate();
    const [data, setData] = useState<ManagerData | null>(null);

    useEffect(() => {
        fetchDashboard().then((d) => setData(d as unknown as ManagerData));
    }, []);

    if (!data) return <p className="approval-queue__loading">Loading...</p>;

    return (
        <div className="dashboard-home">
            <h2>Manager Dashboard</h2>
            <div className="dashboard-actions">
                <button className="btn btn--primary" onClick={() => navigate('/dashboard/approvals')}>
                    Review Pending ({data.pending})
                </button>
                <button className="btn btn--outline" onClick={() => navigate('/dashboard/approvals/history')}>
                    View History
                </button>
            </div>

            <div className="stats-grid">
                <StatCard value={data.pending} label="Pending Review" accent="amber" />
                <StatCard value={data.approved_today} label="Approved Today" accent="green" />
                <StatCard value={data.total_approved} label="Total Approved" accent="blue" />
                <StatCard value={data.total_rejected} label="Total Rejected" accent="red" />
            </div>

            {data.recent_pending.length > 0 && (
                <div className="dashboard-section">
                    <h3>Awaiting Your Review</h3>
                    <div className="card">
                        <table className="data-table">
                            <thead><tr><th>ID</th><th>Laptop</th><th>Requester</th><th>Status</th></tr></thead>
                            <tbody>
                                {data.recent_pending.map((r) => (
                                    <tr key={r.id}>
                                        <td>#{r.id}</td>
                                        <td>{r.laptop_brand} {r.laptop_model}</td>
                                        <td>{r.requester?.name}</td>
                                        <td><StatusBadge status={r.status} /></td>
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

function StatCard({ value, label, accent }: { value: number; label: string; accent: string }) {
    return (
        <div className={`card stat-card stat-card--${accent}`}>
            <span className="stat-card__value">{value}</span>
            <span className="stat-card__label">{label}</span>
        </div>
    );
}

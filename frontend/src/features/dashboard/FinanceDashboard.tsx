import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchDashboard } from '../../services/dashboard.service';
import StatusBadge from '../../components/StatusBadge';
import type { ProcurementRequest } from '../../types/request.types';
import '../dashboard/DashboardHome.css';

interface FinanceData {
    pending: number;
    approved: number;
    rejected: number;
    total_cost: number;
    recent_pending: ProcurementRequest[];
}

export default function FinanceDashboard() {
    const navigate = useNavigate();
    const [data, setData] = useState<FinanceData | null>(null);

    useEffect(() => {
        fetchDashboard().then((d) => setData(d as unknown as FinanceData));
    }, []);

    if (!data) return <p className="approval-queue__loading">Loading...</p>;

    return (
        <div className="dashboard-home">
            <h2>Finance Dashboard</h2>
            <div className="dashboard-actions">
                <button className="btn btn--primary" onClick={() => navigate('/dashboard/budget-review')}>
                    Review Budget ({data.pending})
                </button>
                <button className="btn btn--outline" onClick={() => navigate('/dashboard/budget-review/history')}>
                    View History
                </button>
            </div>

            <div className="stats-grid">
                <StatCard value={data.pending} label="Pending Budget" accent="amber" />
                <StatCard value={data.approved} label="Approved" accent="green" />
                <StatCard value={data.rejected} label="Rejected" accent="red" />
                <StatCard
                    value={`Rp ${Number(data.total_cost).toLocaleString('id-ID')}`}
                    label="Total Expenditure" accent="blue" isText />
            </div>

            {data.recent_pending.length > 0 && (
                <div className="dashboard-section">
                    <h3>Pending Budget Review</h3>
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

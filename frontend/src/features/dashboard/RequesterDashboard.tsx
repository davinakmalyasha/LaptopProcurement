import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchDashboard } from '../../services/dashboard.service';
import StatusBadge from '../../components/StatusBadge';
import type { ProcurementRequest } from '../../types/request.types';
import '../dashboard/DashboardHome.css';

interface RequesterData {
    total: number;
    draft: number;
    submitted: number;
    approved: number;
    completed: number;
    recent: ProcurementRequest[];
}

export default function RequesterDashboard() {
    const navigate = useNavigate();
    const [data, setData] = useState<RequesterData | null>(null);

    useEffect(() => {
        fetchDashboard().then((d) => setData(d as unknown as RequesterData));
    }, []);

    if (!data) return <p className="approval-queue__loading">Loading...</p>;

    return (
        <div className="dashboard-home">
            <h2>My Dashboard</h2>
            <div className="dashboard-actions">
                <button className="btn btn--primary" onClick={() => navigate('/dashboard/requests/new')}>
                    + New Request
                </button>
                <button className="btn btn--outline" onClick={() => navigate('/dashboard/requests')}>
                    View All Requests
                </button>
            </div>

            <div className="stats-grid">
                <StatCard value={data.total} label="Total Orders" accent="blue" />
                <StatCard value={data.draft} label="Drafts" accent="amber" />
                <StatCard value={data.submitted} label="Submitted" accent="purple" />
                <StatCard value={data.approved} label="Approved" accent="green" />
                <StatCard value={data.completed} label="Completed" accent="teal" />
            </div>

            {data.recent.length > 0 && (
                <div className="dashboard-section">
                    <h3>Recent Requests</h3>
                    <div className="card">
                        <table className="data-table">
                            <thead><tr><th>ID</th><th>Laptop</th><th>Status</th><th>Updated</th></tr></thead>
                            <tbody>
                                {data.recent.map((r) => (
                                    <tr key={r.id} style={{ cursor: 'pointer' }}
                                        onClick={() => navigate(`/dashboard/requests/${r.id}`)}>
                                        <td>#{r.id}</td>
                                        <td>{r.laptop_brand} {r.laptop_model}</td>
                                        <td><StatusBadge status={r.status} /></td>
                                        <td>{new Date(r.updated_at).toLocaleDateString()}</td>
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

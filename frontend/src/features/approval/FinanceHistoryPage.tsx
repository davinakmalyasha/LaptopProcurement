import { useState, useEffect } from 'react';
import { fetchFinanceHistory } from '../../services/approval.service';
import StatusBadge from '../../components/StatusBadge';
import type { ProcurementRequest, PaginatedResponse } from '../../types/request.types';

export default function FinanceHistoryPage() {
    const [data, setData] = useState<PaginatedResponse<ProcurementRequest> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFinanceHistory().then((result) => {
            setData(result);
            setLoading(false);
        });
    }, []);

    if (loading) return <p className="approval-queue__loading">Loading...</p>;

    return (
        <div className="approval-history">
            <h2>Budget Review History</h2>
            {data && data.data.length === 0 ? (
                <div className="card approval-queue__empty"><p>No history yet.</p></div>
            ) : (
                <div className="card">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Laptop</th>
                                <th>Requester</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data?.data.map((r) => (
                                <tr key={r.id}>
                                    <td>#{r.id}</td>
                                    <td>{r.laptop_brand} {r.laptop_model}</td>
                                    <td>{r.requester?.name}</td>
                                    <td><StatusBadge status={r.status} /></td>
                                    <td>{new Date(r.updated_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

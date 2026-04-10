import { useAuditLogs } from './hooks/useAuditLogs';
import AuditFilters from './AuditFilters';
import Pagination from '../../components/Pagination';
import './AuditTrailPage.css';

export default function AuditTrailPage() {
    const { logs, page, lastPage, isLoading, filters, setPage, handleFilterChange } = useAuditLogs();

    return (
        <div className="audit-page">
            <AuditFilters filters={filters} onChange={handleFilterChange} />

            <div className="card audit-table-container">
                {isLoading && page === 1 ? (
                    <div className="loading">Loading logs...</div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Timestamp</th>
                                <th>Actor</th>
                                <th>Request</th>
                                <th>Action</th>
                                <th>Comments</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="text-center">No audit logs found.</td>
                                </tr>
                            ) : (
                                logs.map(log => (
                                    <tr key={log.id}>
                                        <td className="whitespace-nowrap">{new Date(log.created_at).toLocaleString()}</td>
                                        <td><strong>{log.actor?.name}</strong></td>
                                        <td>
                                            {log.procurement_request ? (
                                                <span className="request-link">
                                                    #{log.request_id} - {log.procurement_request.laptop_brand}
                                                </span>
                                            ) : `Request #${log.request_id}`}
                                        </td>
                                        <td>
                                            <span className="audit-action-badge">{log.action}</span>
                                        </td>
                                        <td className="audit-comment-cell">{log.comments || '-'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <Pagination current={page} last={lastPage} onChange={setPage} />
        </div>
    );
}

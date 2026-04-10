interface AuditFiltersProps {
    filters: { action: string; start_date: string; end_date: string };
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function AuditFilters({ filters, onChange }: AuditFiltersProps) {
    return (
        <div className="card audit-filters">
            <div className="form-group">
                <label>Action/Status</label>
                <input type="text" name="action" placeholder="Search action..."
                    value={filters.action} onChange={onChange} className="form-input" />
            </div>
            <div className="form-group">
                <label>Start Date</label>
                <input type="date" name="start_date"
                    value={filters.start_date} onChange={onChange} className="form-input" />
            </div>
            <div className="form-group">
                <label>End Date</label>
                <input type="date" name="end_date"
                    value={filters.end_date} onChange={onChange} className="form-input" />
            </div>
        </div>
    );
}

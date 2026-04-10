interface PaginationProps {
    current: number;
    last: number;
    onChange: (page: number) => void;
}

export default function Pagination({ current, last, onChange }: PaginationProps) {
    if (last <= 1) return null;
    return (
        <div className="pagination">
            <button className="btn btn--outline btn--sm" disabled={current === 1}
                onClick={() => onChange(current - 1)}>Previous</button>
            <span className="pagination__info">Page {current} of {last}</span>
            <button className="btn btn--outline btn--sm" disabled={current === last}
                onClick={() => onChange(current + 1)}>Next</button>
        </div>
    );
}

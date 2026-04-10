import type { AuditLogEntry } from '../types/procurement.types';
import './AuditTimeline.css';

interface AuditTimelineProps {
    entries: AuditLogEntry[];
    title?: string;
}

export default function AuditTimeline({ entries, title = "Audit Trail" }: AuditTimelineProps) {
    if (entries.length === 0) return null;

    return (
        <div className="audit-timeline">
            <h3 className="audit-timeline__title">{title}</h3>
            <div className="audit-timeline__list">
                {entries.map((entry) => (
                    <div key={entry.id} className="audit-timeline__item">
                        <div className="audit-timeline__track">
                            <div className="audit-timeline__dot" />
                            <div className="audit-timeline__line" />
                        </div>
                        <div className="audit-timeline__content">
                            <div className="audit-timeline__header">
                                <span className="audit-timeline__actor">{entry.actor?.name || 'System'}</span>
                                <time className="audit-timeline__time">
                                    {new Date(entry.created_at).toLocaleString()}
                                </time>
                            </div>
                            <div className="audit-timeline__action">{entry.action}</div>
                            {entry.comments && (
                                <div className="audit-timeline__comment">
                                    "{entry.comments}"
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

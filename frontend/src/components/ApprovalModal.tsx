import { useState } from 'react';
import './ApprovalModal.css';

interface ApprovalModalProps {
    requestId: number;
    action: 'approve' | 'reject';
    onConfirm: (id: number, comments?: string) => Promise<void>;
    onClose: () => void;
}

export default function ApprovalModal({ requestId, action, onConfirm, onClose }: ApprovalModalProps) {
    const [comments, setComments] = useState('');
    const [loading, setLoading] = useState(false);

    const isReject = action === 'reject';
    const title = isReject ? 'Reject Request' : 'Approve Request';
    const btnClass = isReject ? 'btn btn--danger' : 'btn btn--success';

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await onConfirm(requestId, comments || undefined);
            onClose();
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card card" onClick={(e) => e.stopPropagation()}>
                <h3>{title} #{requestId}</h3>
                <div className="form-group">
                    <label>{isReject ? 'Reason for rejection' : 'Comments (optional)'}</label>
                    <textarea
                        className="form-input"
                        rows={3}
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder={isReject ? 'Provide a reason...' : 'Add comments...'}
                        required={isReject}
                    />
                </div>
                <div className="modal-actions">
                    <button className="btn btn--outline" onClick={onClose} disabled={loading}>Cancel</button>
                    <button className={btnClass} onClick={handleSubmit} disabled={loading}>
                        {loading ? 'Processing...' : isReject ? 'Reject' : 'Approve'}
                    </button>
                </div>
            </div>
        </div>
    );
}

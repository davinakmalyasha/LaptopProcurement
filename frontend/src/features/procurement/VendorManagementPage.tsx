import { useState, useEffect } from 'react';
import { fetchVendors, createVendor, deleteVendor } from '../../services/procurement.service';
import type { Vendor } from '../../types/procurement.types';
import './ProcurementPage.css';

export default function VendorManagementPage() {
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    const load = async () => {
        setLoading(true);
        const data = await fetchVendors();
        setVendors(data);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const handleDelete = async (id: number) => {
        if (!confirm('Deactivate this vendor?')) return;
        await deleteVendor(id);
        load();
    };

    return (
        <div className="procurement-page">
            <div className="request-list__header">
                <h2>Vendor Management</h2>
                <button className="btn btn--primary" onClick={() => setShowForm(true)}>
                    + Add Vendor
                </button>
            </div>

            {loading && <p className="approval-queue__loading">Loading...</p>}

            {!loading && vendors.length === 0 && (
                <div className="card approval-queue__empty"><p>No vendors yet.</p></div>
            )}

            {!loading && vendors.length > 0 && (
                <div className="vendor-grid">
                    {vendors.map((v) => (
                        <div key={v.id} className="card vendor-card">
                            <h3>{v.name}</h3>
                            <p>{v.contact_person || '—'}</p>
                            <p className="vendor-card__email">{v.email || '—'}</p>
                            <p className="vendor-card__phone">{v.phone || '—'}</p>
                            <div className="vendor-card__footer">
                                <span className="vendor-card__rating">★ {v.rating}</span>
                                <button className="btn btn--danger btn--sm" onClick={() => handleDelete(v.id)}>
                                    Deactivate
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showForm && (
                <AddVendorModal
                    onSubmit={async (data) => {
                        await createVendor(data);
                        setShowForm(false);
                        load();
                    }}
                    onClose={() => setShowForm(false)}
                />
            )}
        </div>
    );
}

function AddVendorModal({ onSubmit, onClose }: {
    onSubmit: (data: Partial<Vendor>) => Promise<void>;
    onClose: () => void;
}) {
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [saving, setSaving] = useState(false);

    const handleSubmit = async () => {
        if (!name) return;
        setSaving(true);
        await onSubmit({ name, contact_person: contact, email, phone });
        setSaving(false);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-card card" onClick={(e) => e.stopPropagation()}>
                <h3>Add New Vendor</h3>
                <div className="form-group">
                    <label>Company Name *</label>
                    <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="form-group">
                    <label>Contact Person</label>
                    <input className="form-input" value={contact} onChange={(e) => setContact(e.target.value)} />
                </div>
                <div className="form-group">
                    <label>Email</label>
                    <input className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="form-group">
                    <label>Phone</label>
                    <input className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div className="modal-actions">
                    <button className="btn btn--outline" onClick={onClose}>Cancel</button>
                    <button className="btn btn--primary" onClick={handleSubmit} disabled={saving || !name}>
                        {saving ? 'Saving...' : 'Add Vendor'}
                    </button>
                </div>
            </div>
        </div>
    );
}

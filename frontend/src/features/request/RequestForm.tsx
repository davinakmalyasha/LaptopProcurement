import { useNavigate, useParams } from 'react-router-dom';
import { useRequestForm } from './hooks/useRequestForm';
import { InputField, SelectField, TextareaField } from '../../components/FormElements';
import {
    BRAND_OPTIONS,
    PROCESSOR_OPTIONS,
    RAM_OPTIONS,
    STORAGE_OPTIONS,
    URGENCY_OPTIONS,
} from '../../types/request.constants';
import './RequestForm.css';

export default function RequestForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const {
        form, errors, saving, submitting, isEdit,
        handleChange, handleSave, handleSaveAndSubmit,
    } = useRequestForm(id);

    const onSave = async () => {
        if (await handleSave()) navigate('/dashboard/requests');
    };

    const onSaveAndSubmit = async () => {
        if (await handleSaveAndSubmit()) navigate('/dashboard/requests');
    };

    return (
        <div className="request-form">
            <h2>{isEdit ? 'Edit Request' : 'New Laptop Request'}</h2>
            <div className="request-form__grid">
                <SelectField label="Brand" value={form.laptop_brand}
                    options={BRAND_OPTIONS.map((b) => ({ value: b, label: b }))}
                    onChange={(v) => handleChange('laptop_brand', v)}
                    error={errors.laptop_brand} />
                <InputField label="Model/Series" value={form.laptop_model}
                    onChange={(v) => handleChange('laptop_model', v)}
                    error={errors.laptop_model} placeholder="e.g. ThinkPad X1 Carbon" />
                <SelectField label="Processor" value={form.processor}
                    options={PROCESSOR_OPTIONS.map((p) => ({ value: p, label: p }))}
                    onChange={(v) => handleChange('processor', v)}
                    error={errors.processor} />
                <SelectField label="RAM (GB)" value={String(form.ram_gb)}
                    options={RAM_OPTIONS.map((r) => ({ value: String(r), label: `${r} GB` }))}
                    onChange={(v) => handleChange('ram_gb', Number(v))}
                    error={errors.ram_gb} />
                <SelectField label="Storage" value={String(form.storage_gb)}
                    options={STORAGE_OPTIONS.map((s) => ({ value: String(s), label: s >= 1024 ? `${s/1024} TB` : `${s} GB` }))}
                    onChange={(v) => handleChange('storage_gb', Number(v))}
                    error={errors.storage_gb} />
                <SelectField label="Urgency" value={form.urgency}
                    options={URGENCY_OPTIONS}
                    onChange={(v) => handleChange('urgency', v)}
                    error={errors.urgency} />
            </div>
            <div className="request-form__full">
                <TextareaField label="Purpose / Justification (min 20 chars)" value={form.purpose}
                    onChange={(v) => handleChange('purpose', v)}
                    error={errors.purpose} placeholder="Explain why you need this laptop..." />
                <TextareaField label="Additional Notes (optional)" value={form.notes || ''}
                    onChange={(v) => handleChange('notes', v)}
                    error={errors.notes} placeholder="Any additional information..." />
            </div>
            <div className="request-form__actions">
                <button className="btn btn--outline" onClick={() => navigate('/dashboard/requests')}>
                    Cancel
                </button>
                <button className="btn btn--primary" onClick={onSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save as Draft'}
                </button>
                <button className="btn btn--success" onClick={onSaveAndSubmit} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Save & Submit'}
                </button>
            </div>
        </div>
    );
}

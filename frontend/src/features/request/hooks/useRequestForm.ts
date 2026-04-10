import { useState, useEffect } from 'react';
import {
    createRequest,
    updateRequest,
    fetchRequest,
    submitRequest,
} from '../../../services/request.service';
import type { CreateRequestPayload } from '../../../types/request.types';

const EMPTY_FORM: CreateRequestPayload = {
    laptop_brand: '',
    laptop_model: '',
    processor: '',
    ram_gb: 16,
    storage_gb: 512,
    purpose: '',
    urgency: 'medium',
    notes: '',
};

export function useRequestForm(id?: string) {
    const isEdit = Boolean(id);
    const [form, setForm] = useState<CreateRequestPayload>(EMPTY_FORM);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [saving, setSaving] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (isEdit && id) {
            fetchRequest(Number(id)).then((req) => {
                setForm({
                    laptop_brand: req.laptop_brand,
                    laptop_model: req.laptop_model,
                    processor: req.processor,
                    ram_gb: req.ram_gb,
                    storage_gb: req.storage_gb,
                    purpose: req.purpose,
                    urgency: req.urgency,
                    notes: req.notes || '',
                });
            });
        }
    }, [isEdit, id]);

    const handleChange = (field: keyof CreateRequestPayload, value: string | number) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: [] }));
    };

    const handleSave = async (): Promise<boolean> => {
        setSaving(true);
        setErrors({});
        try {
            if (isEdit && id) {
                await updateRequest(Number(id), form);
            } else {
                await createRequest(form);
            }
            return true;
        } catch (err: any) {
            if (err.response?.status === 422) {
                setErrors(err.response.data.errors || {});
            }
            return false;
        } finally {
            setSaving(false);
        }
    };

    const handleSaveAndSubmit = async (): Promise<boolean> => {
        setSubmitting(true);
        setErrors({});
        try {
            let reqId = Number(id);
            if (isEdit && id) {
                await updateRequest(reqId, form);
            } else {
                const created = await createRequest(form);
                reqId = created.id;
            }
            await submitRequest(reqId);
            return true;
        } catch (err: any) {
            if (err.response?.status === 422) {
                setErrors(err.response.data.errors || {});
            }
            return false;
        } finally {
            setSubmitting(false);
        }
    };

    return { form, errors, saving, submitting, isEdit, handleChange, handleSave, handleSaveAndSubmit };
}

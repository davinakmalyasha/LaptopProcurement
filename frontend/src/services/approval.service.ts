import api from './api';
import type { ProcurementRequest, PaginatedResponse } from '../types/request.types';

// ---- Manager Approvals ----

export async function fetchManagerPending(page = 1): Promise<PaginatedResponse<ProcurementRequest>> {
    const res = await api.get<PaginatedResponse<ProcurementRequest>>(
        '/approvals/manager/pending', { params: { page } }
    );
    return res.data;
}

export async function managerApprove(id: number, comments?: string): Promise<void> {
    await api.post(`/approvals/manager/${id}/approve`, { comments });
}

export async function managerReject(id: number, comments?: string): Promise<void> {
    await api.post(`/approvals/manager/${id}/reject`, { comments });
}

export async function fetchManagerHistory(page = 1): Promise<PaginatedResponse<ProcurementRequest>> {
    const res = await api.get<PaginatedResponse<ProcurementRequest>>(
        '/approvals/manager/history', { params: { page } }
    );
    return res.data;
}

// ---- Finance Approvals ----

export async function fetchFinancePending(page = 1): Promise<PaginatedResponse<ProcurementRequest>> {
    const res = await api.get<PaginatedResponse<ProcurementRequest>>(
        '/approvals/finance/pending', { params: { page } }
    );
    return res.data;
}

export async function financeApprove(id: number, comments?: string): Promise<void> {
    await api.post(`/approvals/finance/${id}/approve`, { comments });
}

export async function financeReject(id: number, comments?: string): Promise<void> {
    await api.post(`/approvals/finance/${id}/reject`, { comments });
}

export async function fetchFinanceHistory(page = 1): Promise<PaginatedResponse<ProcurementRequest>> {
    const res = await api.get<PaginatedResponse<ProcurementRequest>>(
        '/approvals/finance/history', { params: { page } }
    );
    return res.data;
}

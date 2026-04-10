import api from './api';
import type {
    ProcurementRequest,
    CreateRequestPayload,
    PaginatedResponse,
} from '../types/request.types';
import type { AuditLogEntry } from '../types/procurement.types';

export async function fetchMyRequests(
    page = 1,
    status?: string
): Promise<PaginatedResponse<ProcurementRequest>> {
    const params: Record<string, string | number> = { page };
    if (status) params.status = status;
    const res = await api.get<PaginatedResponse<ProcurementRequest>>('/requests', { params });
    return res.data;
}

export async function fetchRequest(id: number): Promise<ProcurementRequest> {
    const res = await api.get<{ data: ProcurementRequest }>(`/requests/${id}`);
    return res.data.data;
}

export async function createRequest(payload: CreateRequestPayload): Promise<ProcurementRequest> {
    const res = await api.post<{ data: ProcurementRequest }>('/requests', payload);
    return res.data.data;
}

export async function updateRequest(
    id: number,
    payload: CreateRequestPayload
): Promise<ProcurementRequest> {
    const res = await api.put<{ data: ProcurementRequest }>(`/requests/${id}`, payload);
    return res.data.data;
}

export async function submitRequest(id: number): Promise<ProcurementRequest> {
    const res = await api.post<{ data: ProcurementRequest }>(`/requests/${id}/submit`);
    return res.data.data;
}

export async function cancelRequest(id: number): Promise<ProcurementRequest> {
    const res = await api.post<{ data: ProcurementRequest }>(`/requests/${id}/cancel`);
    return res.data.data;
}

export async function fetchAuditTrail(requestId: number): Promise<AuditLogEntry[]> {
    const res = await api.get<{ data: AuditLogEntry[] }>(`/requests/${requestId}/audit-trail`);
    return res.data.data;
}

import api from './api';
import type { ProcurementRequest, PaginatedResponse } from '../types/request.types';
import type { PurchaseOrder, Vendor } from '../types/procurement.types';

// ---- Procurement Queue ----

export async function fetchProcurementPending(page = 1): Promise<PaginatedResponse<ProcurementRequest>> {
    const res = await api.get<PaginatedResponse<ProcurementRequest>>(
        '/procurement/pending', { params: { page } }
    );
    return res.data;
}

export async function createPurchaseOrder(
    requestId: number,
    data: { vendor_id: number; total_cost: number }
): Promise<PurchaseOrder> {
    const res = await api.post<{ data: PurchaseOrder }>(`/procurement/${requestId}/create-po`, data);
    return res.data.data;
}

export async function updatePOStatus(poId: number, status: string): Promise<PurchaseOrder> {
    const res = await api.put<{ data: PurchaseOrder }>(`/procurement/po/${poId}/status`, { status });
    return res.data.data;
}

export async function fetchPurchaseOrders(page = 1): Promise<PaginatedResponse<PurchaseOrder>> {
    const res = await api.get<PaginatedResponse<PurchaseOrder>>('/procurement/po', { params: { page } });
    return res.data;
}

export async function completeRequest(requestId: number): Promise<void> {
    await api.post(`/procurement/${requestId}/complete`);
}

// ---- Vendors ----

export async function fetchVendors(): Promise<Vendor[]> {
    const res = await api.get<{ data: Vendor[] }>('/procurement/vendors');
    return res.data.data;
}

export async function createVendor(data: Partial<Vendor>): Promise<Vendor> {
    const res = await api.post<{ data: Vendor }>('/procurement/vendors', data);
    return res.data.data;
}

export async function updateVendor(id: number, data: Partial<Vendor>): Promise<Vendor> {
    const res = await api.put<{ data: Vendor }>(`/procurement/vendors/${id}`, data);
    return res.data.data;
}

export async function deleteVendor(id: number): Promise<void> {
    await api.delete(`/procurement/vendors/${id}`);
}

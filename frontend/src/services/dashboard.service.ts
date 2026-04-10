import api from './api';

export interface DashboardData {
    [key: string]: unknown;
}

export async function fetchDashboard(): Promise<DashboardData> {
    const res = await api.get<{ data: DashboardData }>('/dashboard');
    return res.data.data;
}

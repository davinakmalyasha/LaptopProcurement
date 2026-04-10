import api from './api';

export interface Notification {
    id: number;
    user_id: number;
    request_id: number | null;
    message: string;
    read_at: string | null;
    created_at: string;
}

export interface PaginatedNotifications {
    data: Notification[];
    current_page: number;
    last_page: number;
    total: number;
}

export const fetchNotifications = async (page = 1) => {
    const response = await api.get<PaginatedNotifications>(`/notifications?page=${page}`);
    return response.data;
};

export const fetchUnreadCount = async () => {
    const response = await api.get<{ count: number }>('/notifications/unread-count');
    return response.data;
};

export const markAsRead = async (id: number) => {
    await api.post(`/notifications/${id}/read`);
};

export const markAllAsRead = async () => {
    await api.post('/notifications/read-all');
};

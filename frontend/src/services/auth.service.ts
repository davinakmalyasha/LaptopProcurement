import api, { setAuthToken } from './api';
import type { LoginRequest, LoginResponse, User } from '../types/auth.types';

export async function loginUser(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/login', credentials);
    const { token } = response.data;

    // Persist token for session
    sessionStorage.setItem('auth_token', token);
    setAuthToken(token);

    return response.data;
}

export async function logoutUser(): Promise<void> {
    try {
        await api.post('/logout');
    } finally {
        sessionStorage.removeItem('auth_token');
        setAuthToken(null);
    }
}

export async function fetchCurrentUser(): Promise<User> {
    const response = await api.get<{ user: User }>('/user');
    return response.data.user;
}

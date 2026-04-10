import { create } from 'zustand';
import type { AuthState, LoginRequest } from '../types/auth.types';
import { loginUser, logoutUser, fetchCurrentUser } from '../services/auth.service';

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: sessionStorage.getItem('auth_token'),
    isAuthenticated: false,
    isLoading: true,

    login: async (credentials: LoginRequest) => {
        const data = await loginUser(credentials);
        set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            isLoading: false,
        });
    },

    logout: async () => {
        await logoutUser();
        set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
        });
    },

    fetchUser: async () => {
        const token = sessionStorage.getItem('auth_token');
        if (!token) {
            set({ user: null, isAuthenticated: false, isLoading: false });
            return;
        }

        try {
            const user = await fetchCurrentUser();
            set({ user, token, isAuthenticated: true, isLoading: false });
        } catch {
            sessionStorage.removeItem('auth_token');
            set({ user: null, token: null, isAuthenticated: false, isLoading: false });
        }
    },

    reset: () => {
        sessionStorage.removeItem('auth_token');
        set({ user: null, token: null, isAuthenticated: false, isLoading: false });
    },
}));

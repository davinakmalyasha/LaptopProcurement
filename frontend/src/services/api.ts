import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

/**
 * Set the Authorization header for all subsequent requests.
 */
export function setAuthToken(token: string | null): void {
    if (token) {
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete api.defaults.headers.common['Authorization'];
    }
}

/**
 * Load token from sessionStorage on init.
 */
const savedToken = sessionStorage.getItem('auth_token');
if (savedToken) {
    setAuthToken(savedToken);
}

/**
 * Response interceptor: 401 → clear auth and redirect to login.
 */
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            sessionStorage.removeItem('auth_token');
            setAuthToken(null);
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;

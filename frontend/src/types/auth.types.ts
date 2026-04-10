export type UserRole = 'requester' | 'manager' | 'finance' | 'procurement';

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    department: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    message: string;
    user: User;
    token: string;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (credentials: LoginRequest) => Promise<void>;
    logout: () => Promise<void>;
    fetchUser: () => Promise<void>;
    reset: () => void;
}

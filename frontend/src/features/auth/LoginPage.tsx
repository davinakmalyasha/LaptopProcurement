import { useState } from 'react';
import { useAuthStore } from '../../hooks/useAuthStore';
import './LoginPage.css';

export default function LoginPage() {
    const { login } = useAuthStore();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            await login({ email, password });
        } catch {
            setError('Invalid email or password.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card card">
                <div className="login-header">
                    <h1 className="login-title">PengadaanLaptop</h1>
                    <p className="login-subtitle">Enterprise Procurement System</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {error && <div className="login-error">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            className="form-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            className="form-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn--primary login-btn"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <div className="login-demo">
                    <p className="login-demo__title">Demo Accounts</p>
                    <div className="login-demo__accounts">
                        <span>budi@company.com</span>
                        <span>ahmad@company.com</span>
                        <span>rizky@company.com</span>
                        <span>mega@company.com</span>
                    </div>
                    <p className="login-demo__password">Password: password</p>
                </div>
            </div>
        </div>
    );
}

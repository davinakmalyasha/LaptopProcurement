import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '../hooks/useAuthStore';
import LoginPage from '../features/auth/LoginPage';
import DashboardLayout from '../features/dashboard/DashboardLayout';
import RequestList from '../features/request/RequestList';
import RequestForm from '../features/request/RequestForm';
import RequestDetail from '../features/request/RequestDetail';
import ManagerApprovalPage from '../features/approval/ManagerApprovalPage';
import ManagerHistoryPage from '../features/approval/ManagerHistoryPage';
import FinanceApprovalPage from '../features/approval/FinanceApprovalPage';
import FinanceHistoryPage from '../features/approval/FinanceHistoryPage';
import ProcurementPendingPage from '../features/procurement/ProcurementPendingPage';
import POListPage from '../features/procurement/POListPage';
import VendorManagementPage from '../features/procurement/VendorManagementPage';
import RequesterDashboard from '../features/dashboard/RequesterDashboard';
import ManagerDashboard from '../features/dashboard/ManagerDashboard';
import FinanceDashboard from '../features/dashboard/FinanceDashboard';
import ProcurementDashboard from '../features/dashboard/ProcurementDashboard';
import NotificationPage from '../features/notification/NotificationPage';
import AuditTrailPage from '../features/audit/AuditTrailPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const { isAuthenticated, isLoading } = useAuthStore();
    if (isLoading) return <div className="loading-screen">Loading...</div>;
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return <>{children}</>;
}

function RoleGuard({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: string[] }) {
    const { user } = useAuthStore();
    if (!user) return null;
    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }
    return <>{children}</>;
}

export default function AppRouter() {
    const { fetchUser, isAuthenticated, isLoading } = useAuthStore();
    useEffect(() => { fetchUser(); }, [fetchUser]);
    if (isLoading) return <div className="loading-screen">Loading...</div>;

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={
                    isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
                } />
                <Route path="/dashboard" element={
                    <ProtectedRoute><DashboardLayout /></ProtectedRoute>
                }>
                    <Route index element={<DashboardHome />} />
                    {/* Requester */}
                    <Route path="requests" element={<RequestList />} />
                    <Route path="requests/new" element={<RequestForm />} />
                    <Route path="requests/:id" element={<RequestDetail />} />
                    <Route path="requests/:id/edit" element={<RequestForm />} />
                    {/* Manager */}
                    <Route path="approvals" element={<RoleGuard allowedRoles={['manager']}><ManagerApprovalPage /></RoleGuard>} />
                    <Route path="approvals/history" element={<RoleGuard allowedRoles={['manager']}><ManagerHistoryPage /></RoleGuard>} />
                    {/* Finance */}
                    <Route path="budget-review" element={<RoleGuard allowedRoles={['finance']}><FinanceApprovalPage /></RoleGuard>} />
                    <Route path="budget-review/history" element={<RoleGuard allowedRoles={['finance']}><FinanceHistoryPage /></RoleGuard>} />
                    {/* Procurement */}
                    <Route path="procurement" element={<RoleGuard allowedRoles={['procurement']}><ProcurementPendingPage /></RoleGuard>} />
                    <Route path="procurement/orders" element={<RoleGuard allowedRoles={['procurement']}><POListPage /></RoleGuard>} />
                    <Route path="procurement/vendors" element={<RoleGuard allowedRoles={['procurement']}><VendorManagementPage /></RoleGuard>} />
                    {/* Shared */}
                    <Route path="notifications" element={<NotificationPage />} />
                    <Route path="audit-trail" element={<RoleGuard allowedRoles={['manager', 'finance', 'procurement']}><AuditTrailPage /></RoleGuard>} />
                </Route>
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

function DashboardHome() {
    const { user } = useAuthStore();
    if (!user) return null;

    switch (user.role) {
        case 'requester': return <RequesterDashboard />;
        case 'manager': return <ManagerDashboard />;
        case 'finance': return <FinanceDashboard />;
        case 'procurement': return <ProcurementDashboard />;
        default: return <p>Unknown role</p>;
    }
}

import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../hooks/useAuthStore';
import type { UserRole } from '../../types/auth.types';
import NotificationBell from '../../components/NotificationBell';
import './DashboardLayout.css';

interface NavItem {
    to: string;
    label: string;
    end?: boolean;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
    requester: [
        { to: '/dashboard', label: 'Dashboard', end: true },
        { to: '/dashboard/requests', label: 'My Requests' },
    ],
    manager: [
        { to: '/dashboard', label: 'Dashboard', end: true },
        { to: '/dashboard/approvals', label: 'Pending Approvals' },
        { to: '/dashboard/approvals/history', label: 'Approval History' },
        { to: '/dashboard/audit-trail', label: 'Audit Trail' },
    ],
    finance: [
        { to: '/dashboard', label: 'Dashboard', end: true },
        { to: '/dashboard/budget-review', label: 'Budget Review' },
        { to: '/dashboard/budget-review/history', label: 'Review History' },
        { to: '/dashboard/audit-trail', label: 'Audit Trail' },
    ],
    procurement: [
        { to: '/dashboard', label: 'Dashboard', end: true },
        { to: '/dashboard/procurement', label: 'Pending POs' },
        { to: '/dashboard/procurement/orders', label: 'All Orders' },
        { to: '/dashboard/procurement/vendors', label: 'Vendors' },
        { to: '/dashboard/audit-trail', label: 'Audit Trail' },
    ],
};

export default function DashboardLayout() {
    const { user, logout } = useAuthStore();
    const location = useLocation();

    if (!user) return null;

    const navItems = NAV_BY_ROLE[user.role] || [];
    const pageTitle = getPageTitle(location.pathname);

    return (
        <div className="dashboard-layout">
            <aside className="sidebar">
                <div className="sidebar__brand">
                    <h2 className="sidebar__title">PengadaanLaptop</h2>
                </div>
                <nav className="sidebar__nav">
                    {navItems.map((item) => (
                        <NavLink key={item.to} to={item.to} end={item.end}
                            className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="sidebar__footer">
                    <div className="sidebar__user">
                        <span className="sidebar__user-name">{user.name}</span>
                        <span className="sidebar__user-role">{user.role}</span>
                    </div>
                    <button className="btn btn--outline sidebar__logout" onClick={logout}>
                        Logout
                    </button>
                </div>
            </aside>
            <main className="main-content">
                <header className="topbar">
                    <h1 className="topbar__title">{pageTitle}</h1>
                    <div className="topbar__right">
                        <NotificationBell />
                        <span className="topbar__department">{user.department}</span>
                    </div>
                </header>
                <div className="main-content__body">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

function getPageTitle(path: string): string {
    if (path.includes('/requests/new')) return 'New Request';
    if (path.includes('/edit')) return 'Edit Request';
    if (path.match(/\/requests\/\d+/)) return 'Request Detail';
    if (path.includes('/requests')) return 'My Requests';
    if (path.includes('/approvals/history')) return 'Approval History';
    if (path.includes('/approvals')) return 'Pending Approvals';
    if (path.includes('/budget-review/history')) return 'Review History';
    if (path.includes('/budget-review')) return 'Budget Review';
    if (path.includes('/procurement/orders')) return 'Purchase Orders';
    if (path.includes('/procurement/vendors')) return 'Vendor Management';
    if (path.includes('/procurement')) return 'Pending POs';
    if (path.includes('/notifications')) return 'Notifications';
    if (path.includes('/audit-trail')) return 'Audit Trail';
    return 'Dashboard';
}

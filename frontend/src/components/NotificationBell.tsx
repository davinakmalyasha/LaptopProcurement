import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../hooks/useNotifications';
import './NotificationBell.css';

export default function NotificationBell() {
    const navigate = useNavigate();
    const {
        unreadCount, notifications, isOpen, dropdownRef,
        setIsOpen, handleNotifClick, handleMarkAllRead,
    } = useNotifications();

    const onNotifClick = async (notif: typeof notifications[0]) => {
        const path = await handleNotifClick(notif);
        navigate(path);
    };

    return (
        <div className="notif-bell" ref={dropdownRef}>
            <div className="notif-bell__trigger" onClick={() => setIsOpen(!isOpen)}>
                <span className="notif-bell__icon">🔔</span>
                {unreadCount > 0 && (
                    <span className="notif-bell__badge">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </div>

            {isOpen && (
                <div className="notif-dropdown">
                    <div className="notif-dropdown__header">
                        <h4>Notifications</h4>
                        {unreadCount > 0 && (
                            <button className="btn btn--text" onClick={handleMarkAllRead}
                                style={{ fontSize: '0.75rem' }}>
                                Mark all as read
                            </button>
                        )}
                    </div>

                    <div className="notif-dropdown__list">
                        {notifications.length === 0 ? (
                            <div className="notif-empty">No notifications yet</div>
                        ) : (
                            notifications.map(notif => (
                                <div key={notif.id}
                                    className={`notif-item ${!notif.read_at ? 'notif-item--unread' : ''}`}
                                    onClick={() => onNotifClick(notif)}>
                                    <div className="notif-item__message">{notif.message}</div>
                                    <div className="notif-item__date">
                                        {new Date(notif.created_at).toLocaleString()}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="notif-dropdown__footer">
                        <button className="btn btn--text btn--full"
                            onClick={() => { setIsOpen(false); navigate('/dashboard/notifications'); }}>
                            View all notifications
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

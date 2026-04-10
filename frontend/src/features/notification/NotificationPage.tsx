import { useState, useEffect } from 'react';
import { fetchNotifications, markAsRead, type Notification } from '../../services/notification.service';
import './NotificationPage.css';

export default function NotificationPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);

    const loadNotifications = async (p: number) => {
        setIsLoading(true);
        try {
            const data = await fetchNotifications(p);
            setNotifications(data.data);
            setLastPage(data.last_page);
        } catch (error) {
            console.error('Failed to load notifications', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications(page);
    }, [page]);

    const handleMarkRead = async (id: number) => {
        await markAsRead(id);
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n));
    };

    if (isLoading && page === 1) return <div className="loading">Loading notifications...</div>;

    return (
        <div className="notif-page">
            <div className="notif-page__list">
                {notifications.length === 0 ? (
                    <div className="card notif-empty-state">
                        <span className="notif-empty-state__icon">📭</span>
                        <h3>No notifications yet</h3>
                        <p>We'll notify you when your requests move through the approval process.</p>
                    </div>
                ) : (
                    notifications.map(notif => (
                        <div 
                            key={notif.id} 
                            className={`card notif-card ${!notif.read_at ? 'notif-card--unread' : ''}`}
                            onClick={() => !notif.read_at && handleMarkRead(notif.id)}
                        >
                            <div className="notif-card__content">
                                <p className="notif-card__message">{notif.message}</p>
                                <span className="notif-card__date">
                                    {new Date(notif.created_at).toLocaleString()}
                                </span>
                            </div>
                            {!notif.read_at && <span className="notif-card__dot"></span>}
                        </div>
                    ))
                )}
            </div>

            {lastPage > 1 && (
                <div className="pagination">
                    <button 
                        className="btn btn--outline" 
                        disabled={page === 1} 
                        onClick={() => setPage(page - 1)}
                    >
                        Previous
                    </button>
                    <span className="pagination__info">Page {page} of {lastPage}</span>
                    <button 
                        className="btn btn--outline" 
                        disabled={page === lastPage} 
                        onClick={() => setPage(page + 1)}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}

import { useState, useEffect, useRef } from 'react';
import { fetchUnreadCount, fetchNotifications, markAsRead, markAllAsRead, type Notification } from '../services/notification.service';

export function useNotifications() {
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const loadUnreadCount = async () => {
        try {
            const data = await fetchUnreadCount();
            setUnreadCount(data.count);
        } catch { /* silently fail */ }
    };

    const loadNotifications = async () => {
        try {
            const data = await fetchNotifications(1);
            setNotifications(data.data.slice(0, 5));
        } catch { /* silently fail */ }
    };

    useEffect(() => {
        loadUnreadCount();
        const interval = setInterval(loadUnreadCount, 60000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (isOpen) loadNotifications();
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleNotifClick = async (notif: Notification) => {
        if (!notif.read_at) {
            await markAsRead(notif.id);
            setUnreadCount(prev => Math.max(0, prev - 1));
        }
        setIsOpen(false);
        return notif.request_id ? `/dashboard/requests/${notif.request_id}` : '/dashboard/notifications';
    };

    const handleMarkAllRead = async () => {
        await markAllAsRead();
        setUnreadCount(0);
        setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date().toISOString() })));
    };

    return {
        unreadCount, notifications, isOpen, dropdownRef,
        setIsOpen, handleNotifClick, handleMarkAllRead,
    };
}

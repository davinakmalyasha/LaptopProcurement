import { useState, useEffect } from 'react';
import api from '../../../services/api';
import type { AuditLogEntry } from '../../../types/procurement.types';

interface AuditLogWithRequest extends AuditLogEntry {
    procurement_request?: {
        id: number;
        laptop_brand: string;
        laptop_model: string;
    };
}

interface AuditFilters {
    action: string;
    start_date: string;
    end_date: string;
}

interface PaginatedLogs {
    data: AuditLogWithRequest[];
    current_page: number;
    last_page: number;
    total: number;
}

export function useAuditLogs() {
    const [logs, setLogs] = useState<AuditLogWithRequest[]>([]);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [filters, setFilters] = useState<AuditFilters>({
        action: '',
        start_date: '',
        end_date: '',
    });

    const loadLogs = async (p: number) => {
        setIsLoading(true);
        try {
            const res = await api.get<PaginatedLogs>('/audit-logs', {
                params: { page: p, ...filters },
            });
            setLogs(res.data.data);
            setLastPage(res.data.last_page);
        } catch {
            setLogs([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { loadLogs(page); }, [page, filters]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setPage(1);
    };

    return { logs, page, lastPage, isLoading, filters, setPage, handleFilterChange };
}

export type { AuditLogWithRequest, AuditFilters };

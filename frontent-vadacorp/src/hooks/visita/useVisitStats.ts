import { useQuery } from '@tanstack/react-query';
import { API_URL } from '@/config/api';
import { type VisitasFilters } from './useVisita';
import { mapVisitasFiltersToBack } from '@/utils/apiMappers';

const buildStatsQueryString = (filters: VisitasFilters) => {
    const params = new URLSearchParams();
    const backendFilters = mapVisitasFiltersToBack(filters);

    Object.entries(backendFilters).forEach(([key, value]) => {
        if (Array.isArray(value)) {
            if (value.length > 0) {
                params.set(key, String(value));
            }
        } else if (value !== undefined && value !== null && value !== '') {
            params.set(key, String(value));
        }
    });


    const queryString = params.toString();
    return queryString ? `?${queryString}` : '';
};

export type VisitStats = {
    byClassification: { classification: string | null; count: number }[];
    byStatus: { completed: number; pending: number };
    bySeller: { sellerId: number; sellerName: string; count: number }[];
};

const emptyStats: VisitStats = {
    byClassification: [],
    byStatus: { completed: 0, pending: 0 },
    bySeller: [],
};

export function useVisitStats(filters: VisitasFilters = {}) {
    const queryString = buildStatsQueryString(filters);

    const { data, isPending, error, refetch } = useQuery<VisitStats>({
        queryKey: ['visitStats', filters],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/visits/stats${queryString}`, {
                credentials: 'include',
            });
            if (!res.ok) return emptyStats;
            return res.json();
        },
        staleTime: 2 * 60 * 1000,
    });

    return {
        stats: data ?? emptyStats,
        loading: isPending,
        error,
        refetch,
    };

}

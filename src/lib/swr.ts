'use client';

import useSWR, { SWRConfiguration, mutate as globalMutate } from 'swr';
import {
    dashboardApi,
    groupsApi,
    paymentsApi,
    winnersApi,
} from './api';

// =============================================================================
// Global SWR Configuration
// =============================================================================
export const swrConfig: SWRConfiguration = {
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    dedupingInterval: 5000,
    focusThrottleInterval: 10000,
    errorRetryCount: 3,
    keepPreviousData: true,
};

// =============================================================================
// Cache Key Constants
// =============================================================================
export const CACHE_KEYS = {
    DASHBOARD: '/member/dashboard',
    GROUPS: '/member/groups',
    GROUP: (id: string) => `/member/groups/${id}`,
    PAYMENTS: (filters?: { groupId?: string }) => {
        const base = '/member/payments';
        if (!filters?.groupId) return base;
        return `${base}?groupId=${filters.groupId}`;
    },
    WINNERS: (filters?: { groupId?: string }) => {
        const base = '/member/winners';
        if (!filters?.groupId) return base;
        return `${base}?groupId=${filters.groupId}`;
    },
};

// =============================================================================
// Dashboard Hook
// =============================================================================
export function useMemberDashboard() {
    return useSWR(
        CACHE_KEYS.DASHBOARD,
        () => dashboardApi.get(),
        swrConfig
    );
}

// =============================================================================
// Groups Hooks
// =============================================================================
export function useMemberGroups() {
    return useSWR(
        CACHE_KEYS.GROUPS,
        () => groupsApi.list(),
        swrConfig
    );
}

export function useMemberGroup(id: string | undefined) {
    return useSWR(
        id ? CACHE_KEYS.GROUP(id) : null,
        () => groupsApi.get(id!),
        swrConfig
    );
}

// =============================================================================
// Payments Hook
// =============================================================================
export function useMemberPayments(filters?: { groupId?: string }) {
    return useSWR(
        CACHE_KEYS.PAYMENTS(filters),
        () => paymentsApi.list(filters),
        swrConfig
    );
}

// =============================================================================
// Winners Hook
// =============================================================================
export function useMemberWinners(filters?: { groupId?: string }) {
    return useSWR(
        CACHE_KEYS.WINNERS(filters),
        () => winnersApi.list(filters),
        swrConfig
    );
}

// =============================================================================
// Cache Invalidation Helpers
// =============================================================================
export async function invalidateAllCaches() {
    await globalMutate(() => true, undefined, { revalidate: false });
}

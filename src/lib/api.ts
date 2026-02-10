const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface ApiOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: any;
    headers?: Record<string, string>;
}

async function api<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {} } = options;

    const token = typeof window !== 'undefined' ? localStorage.getItem('member_token') : null;

    const config: RequestInit = {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...headers,
        },
    };

    if (body) {
        config.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Something went wrong' }));
        throw new Error(error.error || error.message || 'API Error');
    }

    return response.json();
}

// Member Auth APIs
export const authApi = {
    login: (phone: string, pin: string) =>
        api<{ token: string; member: any }>('/api/member/auth/login', {
            method: 'POST',
            body: { phone, pin },
        }),
    logout: () => api('/api/member/auth/logout', { method: 'POST' }),
    me: () => api<any>('/api/member/auth/me'),
};

// Member Dashboard API
export const dashboardApi = {
    get: () =>
        api<{
            stats: {
                activeGroups: number;
                totalGroups: number;
                totalPaid: number;
                totalPending: number;
                totalOverdue: number;
                totalWins: number;
                totalPrizeAmount: number;
            };
            recentPayments: any[];
            upcomingDues: any[];
        }>('/api/member/dashboard'),
};

// Member Groups APIs
export const groupsApi = {
    list: () => api<any[]>('/api/member/groups'),
    get: (id: string) =>
        api<{
            group: any;
            subscription: any;
            payments: any[];
            winners: any[];
        }>(`/api/member/groups/${id}`),
};

// Member Payments API
export const paymentsApi = {
    list: (filters?: { groupId?: string; page?: number; limit?: number }) => {
        const params = new URLSearchParams();
        if (filters?.groupId) params.set('groupId', filters.groupId);
        if (filters?.page) params.set('page', filters.page.toString());
        if (filters?.limit) params.set('limit', filters.limit.toString());
        const query = params.toString() ? `?${params.toString()}` : '';
        return api<{ payments: any[]; pagination: any }>(`/api/member/payments${query}`);
    },
};

// Member Winners API
export const winnersApi = {
    list: (filters?: { groupId?: string }) => {
        const params = new URLSearchParams();
        if (filters?.groupId) params.set('groupId', filters.groupId);
        const query = params.toString() ? `?${params.toString()}` : '';
        return api<any[]>(`/api/member/winners${query}`);
    },
};

// Member Profile API
export const profileApi = {
    get: () => api<any>('/api/member/profile'),
    update: (data: { name?: string; email?: string; address?: string }) =>
        api<any>('/api/member/profile', { method: 'PUT', body: data }),
    changePin: (currentPin: string, newPin: string) =>
        api<any>('/api/member/auth/change-pin', { method: 'PUT', body: { currentPin, newPin } }),
};

// Member Notifications API
export const notificationsApi = {
    history: (page = 1, limit = 20) =>
        api<{
            notifications: Array<{
                _id: string;
                title: string;
                body: string;
                image?: string;
                url?: string;
                priority: 'normal' | 'urgent';
                sentAt: string;
                targetType: string;
            }>;
            pagination: { page: number; limit: number; total: number; pages: number };
        }>(`/api/member/notifications?page=${page}&limit=${limit}`),
};

// Push Notification APIs
export const pushApi = {
    getVapidKey: () =>
        api<{ publicKey: string; configured: boolean }>('/api/push/vapid-key'),
    subscribe: (subscription: PushSubscriptionJSON, userAgent?: string) =>
        api<{ success: boolean; message: string; id: string }>('/api/push/subscribe', {
            method: 'POST',
            body: { subscription, userAgent },
        }),
    unsubscribe: (endpoint: string) =>
        api<{ success: boolean; message: string }>('/api/push/subscribe', {
            method: 'DELETE',
            body: { endpoint },
        }),
};

export default api;

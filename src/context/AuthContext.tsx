'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '@/lib/api';
import { useRouter, usePathname } from 'next/navigation';

interface Member {
    id: string;
    name: string;
    phone: string;
    email?: string;
    address?: string;
    status: string;
    kycVerified?: boolean;
    organisationId?: string;
    organisationName?: string;
}

interface AuthContextType {
    member: Member | null;
    loading: boolean;
    login: (phone: string, pin: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [member, setMember] = useState<Member | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        checkAuth();
    }, []);

    async function checkAuth() {
        try {
            const memberData = await authApi.me();
            setMember(memberData);
        } catch {
            setMember(null);
            localStorage.removeItem('member_token');
            if (pathname !== '/login') {
                router.replace('/login');
            }
        } finally {
            setLoading(false);
        }
    }

    async function login(phone: string, pin: string) {
        const response = await authApi.login(phone, pin);
        if (response.token) {
            localStorage.setItem('member_token', response.token);
        }
        setMember(response.member);
        router.replace('/');
    }

    async function logout() {
        try {
            await authApi.logout();
        } finally {
            setMember(null);
            localStorage.removeItem('member_token');
            router.replace('/login');
        }
    }

    return (
        <AuthContext.Provider value={{ member, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

'use client';

import { useState } from 'react';
import { useMemberPayments, useMemberGroups } from '@/lib/swr';
import {
    ArrowDownLeft,
    Search,
    Wallet,
    Filter,
    X,
} from 'lucide-react';
import { motion } from 'framer-motion';

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function MemberPaymentsPage() {
    const [selectedGroup, setSelectedGroup] = useState<string>('');
    const { data: groupsData } = useMemberGroups();
    const { data, isLoading } = useMemberPayments(selectedGroup ? { groupId: selectedGroup } : undefined);

    const payments = data?.payments || [];

    // Group payments by date
    const grouped: Record<string, any[]> = {};
    payments.forEach((p: any) => {
        const date = new Date(p.collectedAt).toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
        if (!grouped[date]) grouped[date] = [];
        grouped[date].push(p);
    });

    const totalPaid = payments.reduce((sum: number, p: any) => sum + p.amountPaid, 0);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 p-6">
                <div className="h-8 w-40 bg-zinc-900 rounded-lg animate-pulse mb-6" />
                <div className="space-y-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-16 bg-zinc-900/50 rounded-xl animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-28">
            {/* Header */}
            <header className="sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
                <div className="flex items-center justify-between mb-3">
                    <h1 className="text-lg font-medium text-white">My Payments</h1>
                    {payments.length > 0 && (
                        <span className="text-xs text-teal-400 font-medium bg-teal-500/10 px-2.5 py-1 rounded-full">
                            {formatCurrency(totalPaid)}
                        </span>
                    )}
                </div>

                {/* Group filter pills */}
                {groupsData && groupsData.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
                        <button
                            onClick={() => setSelectedGroup('')}
                            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                !selectedGroup ? 'bg-teal-600 text-white' : 'bg-zinc-900 text-zinc-400 border border-white/5'
                            }`}
                        >
                            All Groups
                        </button>
                        {groupsData.map((sub: any) => (
                            <button
                                key={sub._id}
                                onClick={() => setSelectedGroup(sub.groupId?._id || '')}
                                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                    selectedGroup === sub.groupId?._id ? 'bg-teal-600 text-white' : 'bg-zinc-900 text-zinc-400 border border-white/5'
                                }`}
                            >
                                {sub.groupId?.groupName || 'Group'}
                            </button>
                        ))}
                    </div>
                )}
            </header>

            <main className="p-4 space-y-6">
                {payments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                        <div className="h-16 w-16 rounded-full bg-zinc-900 flex items-center justify-center mb-4 border border-white/5">
                            <Wallet size={24} />
                        </div>
                        <p className="text-sm font-medium">No payments yet</p>
                        <p className="text-xs text-zinc-600 mt-1">Your payment history will appear here</p>
                    </div>
                ) : (
                    Object.entries(grouped).map(([date, dayPayments], idx) => (
                        <motion.div
                            key={date}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                        >
                            <h3 className="text-xs text-zinc-500 font-medium mb-2 ml-1">{date}</h3>
                            <div className="space-y-1.5">
                                {dayPayments.map((p: any) => (
                                    <div key={p._id} className="flex items-center justify-between p-3 bg-zinc-900/30 rounded-xl hover:bg-zinc-900/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                                                p.paymentMode === 'UPI' ? 'bg-purple-500/10 text-purple-400' :
                                                p.paymentMode === 'BANK_TRANSFER' ? 'bg-blue-500/10 text-blue-400' :
                                                p.paymentMode === 'CHEQUE' ? 'bg-amber-500/10 text-amber-400' :
                                                'bg-teal-500/10 text-teal-400'
                                            }`}>
                                                <ArrowDownLeft size={18} />
                                            </div>
                                            <div>
                                                <p className="text-sm text-zinc-200 font-medium">{p.groupId?.groupName || 'Group'}</p>
                                                <p className="text-[10px] text-zinc-600">Period {p.basePeriodNumber} · {p.paymentMode}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-emerald-400">{formatCurrency(p.amountPaid)}</p>
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                                p.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400' :
                                                p.status === 'PARTIAL' ? 'bg-amber-500/10 text-amber-400' :
                                                'bg-zinc-500/10 text-zinc-400'
                                            }`}>
                                                {p.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    ))
                )}
            </main>
        </div>
    );
}

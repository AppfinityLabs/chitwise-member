'use client';

import { useState } from 'react';
import { useMemberGroups } from '@/lib/swr';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import {
    Grid3X3,
    Search,
    ChevronRight,
    AlertTriangle,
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

export default function MemberGroupsPage() {
    const { member } = useAuth();
    const { data: subscriptions, isLoading } = useMemberGroups();
    const [search, setSearch] = useState('');

    const filtered = subscriptions?.filter((sub: any) => {
        const group = sub.groupId;
        return group?.groupName?.toLowerCase().includes(search.toLowerCase());
    }) || [];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 p-6">
                <div className="h-8 w-32 bg-zinc-900 rounded-lg animate-pulse mb-6" />
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-32 bg-zinc-900/50 rounded-2xl animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-28">
            {/* Header */}
            <header className="sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
                <h1 className="text-lg font-medium text-white mb-3">My Groups</h1>
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                        type="text"
                        placeholder="Search groups..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-zinc-900 border border-white/5 text-white rounded-xl py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500/50 placeholder:text-zinc-600"
                    />
                </div>
            </header>

            <main className="p-4 space-y-3">
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                        <div className="h-16 w-16 rounded-full bg-zinc-900 flex items-center justify-center mb-4 border border-white/5">
                            <Grid3X3 size={24} />
                        </div>
                        <p className="text-sm font-medium">No groups found</p>
                        <p className="text-xs text-zinc-600 mt-1">You haven't been enrolled in any groups yet</p>
                    </div>
                ) : (
                    filtered.map((sub: any, index: number) => {
                        const group = sub.groupId;
                        if (!group) return null;
                        const progress = group.totalPeriods > 0
                            ? Math.round((group.currentPeriod / group.totalPeriods) * 100)
                            : 0;
                        const hasOverdue = sub.overdueAmount > 0;

                        return (
                            <motion.div
                                key={sub._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Link
                                    href={`/groups/${group._id}`}
                                    className="block bg-zinc-900/50 border border-white/5 rounded-2xl p-4 hover:bg-zinc-900/80 transition-colors active:scale-[0.98]"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${hasOverdue ? 'bg-rose-500/10 text-rose-400' : 'bg-teal-500/10 text-teal-400'}`}>
                                                {hasOverdue ? <AlertTriangle size={18} /> : <Grid3X3 size={18} />}
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-medium text-white">{group.groupName}</h3>
                                                <p className="text-xs text-zinc-500">{group.frequency} · {sub.units} unit{sub.units !== 1 ? 's' : ''}</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={16} className="text-zinc-600 mt-1" />
                                    </div>

                                    {/* Progress */}
                                    <div className="space-y-2 mb-3">
                                        <div className="flex justify-between text-xs text-zinc-500">
                                            <span>Period {group.currentPeriod} / {group.totalPeriods}</span>
                                            <span>{progress}%</span>
                                        </div>
                                        <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all ${hasOverdue ? 'bg-rose-500' : 'bg-teal-500'}`}
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Financial Summary */}
                                    <div className="flex items-center justify-between text-xs">
                                        <div>
                                            <span className="text-zinc-500">Paid: </span>
                                            <span className="text-emerald-400 font-medium">{formatCurrency(sub.totalCollected)}</span>
                                        </div>
                                        <div>
                                            <span className="text-zinc-500">Pending: </span>
                                            <span className={`font-medium ${sub.pendingAmount > 0 ? 'text-amber-400' : 'text-zinc-400'}`}>
                                                {formatCurrency(sub.pendingAmount)}
                                            </span>
                                        </div>
                                        {hasOverdue && (
                                            <div>
                                                <span className="text-rose-400 font-medium">{formatCurrency(sub.overdueAmount)} due</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Status Badge */}
                                    <div className="mt-3 flex items-center gap-2">
                                        {sub.paymentStatus && (
                                            <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-full ${
                                                sub.paymentStatus === 'ALL_CLEAR' ? 'bg-emerald-500/10 text-emerald-400' :
                                                sub.paymentStatus === 'NOT_STARTED' ? 'bg-zinc-500/10 text-zinc-400' :
                                                sub.paymentStatus === 'DUE' ? 'bg-amber-500/10 text-amber-400' :
                                                sub.paymentStatus === 'OVERDUE' ? 'bg-rose-500/10 text-rose-400' :
                                                'bg-zinc-500/10 text-zinc-400'
                                            }`}>
                                                {sub.paymentStatus === 'ALL_CLEAR' ? '✓ All Clear' :
                                                 sub.paymentStatus === 'NOT_STARTED' ? 'Not Started' :
                                                 sub.paymentStatus === 'DUE' ? 'Due' :
                                                 sub.paymentStatus === 'OVERDUE' ? 'Overdue' :
                                                 sub.paymentStatus}
                                            </span>
                                        )}
                                        <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-full ${
                                            sub.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400' :
                                            sub.status === 'CLOSED' ? 'bg-zinc-500/10 text-zinc-400' :
                                            'bg-rose-500/10 text-rose-400'
                                        }`}>
                                            {sub.status}
                                        </span>
                                        <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-full ${
                                            group.status === 'ACTIVE' ? 'bg-teal-500/10 text-teal-400' : 'bg-zinc-500/10 text-zinc-400'
                                        }`}>
                                            {group.status}
                                        </span>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })
                )}
            </main>
        </div>
    );
}

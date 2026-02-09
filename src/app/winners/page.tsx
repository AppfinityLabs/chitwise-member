'use client';

import { useState } from 'react';
import { useMemberWinners, useMemberGroups } from '@/lib/swr';
import {
    Trophy,
    Star,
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

export default function MemberWinnersPage() {
    const [selectedGroup, setSelectedGroup] = useState<string>('');
    const { data: groupsData } = useMemberGroups();
    const { data: winners, isLoading } = useMemberWinners(selectedGroup ? { groupId: selectedGroup } : undefined);

    const totalPrize = (winners || []).reduce((sum: number, w: any) => sum + w.prizeAmount, 0);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 p-6">
                <div className="h-8 w-32 bg-zinc-900 rounded-lg animate-pulse mb-6" />
                <div className="space-y-4">
                    {[1, 2].map(i => <div key={i} className="h-24 bg-zinc-900/50 rounded-2xl animate-pulse" />)}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-28">
            <header className="sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
                <div className="flex items-center justify-between mb-3">
                    <h1 className="text-lg font-medium text-white">My Wins</h1>
                    {(winners || []).length > 0 && (
                        <span className="text-xs text-amber-400 font-medium bg-amber-500/10 px-2.5 py-1 rounded-full">
                            {formatCurrency(totalPrize)} won
                        </span>
                    )}
                </div>

                {groupsData && groupsData.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
                        <button
                            onClick={() => setSelectedGroup('')}
                            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                !selectedGroup ? 'bg-amber-600 text-white' : 'bg-zinc-900 text-zinc-400 border border-white/5'
                            }`}
                        >
                            All Groups
                        </button>
                        {groupsData.map((sub: any) => (
                            <button
                                key={sub._id}
                                onClick={() => setSelectedGroup(sub.groupId?._id || '')}
                                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                                    selectedGroup === sub.groupId?._id ? 'bg-amber-600 text-white' : 'bg-zinc-900 text-zinc-400 border border-white/5'
                                }`}
                            >
                                {sub.groupId?.groupName || 'Group'}
                            </button>
                        ))}
                    </div>
                )}
            </header>

            <main className="p-4 space-y-3">
                {(winners || []).length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                        <div className="h-16 w-16 rounded-full bg-zinc-900 flex items-center justify-center mb-4 border border-white/5">
                            <Trophy size={24} />
                        </div>
                        <p className="text-sm font-medium">No wins yet</p>
                        <p className="text-xs text-zinc-600 mt-1">Your winning records will appear here</p>
                    </div>
                ) : (
                    (winners || []).map((w: any, idx: number) => (
                        <motion.div
                            key={w._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-zinc-900/50 border border-white/5 rounded-2xl p-4"
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                                        <Trophy size={18} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-medium text-white">{w.groupId?.groupName || 'Group'}</h3>
                                        <p className="text-xs text-zinc-500">Period {w.basePeriodNumber} · {w.selectionMethod}</p>
                                    </div>
                                </div>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                    w.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400' :
                                    w.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400' :
                                    'bg-rose-500/10 text-rose-400'
                                }`}>
                                    {w.status}
                                </span>
                            </div>

                            <div className="grid grid-cols-3 gap-3 text-center">
                                <div className="bg-zinc-950/50 rounded-xl p-2.5">
                                    <p className="text-sm font-semibold text-amber-400">{formatCurrency(w.prizeAmount)}</p>
                                    <p className="text-[10px] text-zinc-600">Prize</p>
                                </div>
                                <div className="bg-zinc-950/50 rounded-xl p-2.5">
                                    <p className="text-sm font-semibold text-zinc-300">{w.winningUnits}</p>
                                    <p className="text-[10px] text-zinc-600">Units</p>
                                </div>
                                <div className="bg-zinc-950/50 rounded-xl p-2.5">
                                    <p className="text-sm font-semibold text-zinc-300">{formatCurrency(w.commissionEarned)}</p>
                                    <p className="text-[10px] text-zinc-600">Commission</p>
                                </div>
                            </div>

                            {w.payoutDate && (
                                <p className="text-[10px] text-zinc-600 mt-2 text-right">
                                    Payout: {new Date(w.payoutDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </p>
                            )}
                        </motion.div>
                    ))
                )}
            </main>
        </div>
    );
}

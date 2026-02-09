'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMemberGroup } from '@/lib/swr';
import {
    ArrowLeft,
    Grid3X3,
    Wallet,
    Trophy,
    Calendar,
    TrendingUp,
    ArrowDownLeft,
    ChevronDown,
    ChevronUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function MemberGroupDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const { data, isLoading } = useMemberGroup(id as string);
    const [activeTab, setActiveTab] = useState<'payments' | 'winners'>('payments');
    const [showAllPayments, setShowAllPayments] = useState(false);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 p-6">
                <div className="h-8 w-20 bg-zinc-900 rounded-lg animate-pulse mb-6" />
                <div className="h-48 bg-zinc-900 rounded-3xl animate-pulse mb-4" />
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-16 bg-zinc-900/50 rounded-xl animate-pulse" />)}
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-500">
                <p>Group not found</p>
            </div>
        );
    }

    const { group, subscription, payments, winners } = data;
    const potValue = group.potValue || group.contributionAmount * group.totalUnits;
    const progress = group.totalPeriods > 0 ? Math.round((group.currentPeriod / group.totalPeriods) * 100) : 0;
    const paymentProgress = subscription.totalDue > 0 ? Math.round((subscription.totalCollected / subscription.totalDue) * 100) : 0;
    const displayPayments = showAllPayments ? payments : payments.slice(0, 10);

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-28">
            {/* Header */}
            <header className="sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-md border-b border-white/5 px-4 py-4 flex items-center gap-4">
                <button onClick={() => router.back()} className="p-2 -ml-2 rounded-full hover:bg-white/5 text-zinc-400 transition-colors">
                    <ArrowLeft size={22} />
                </button>
                <h1 className="text-lg font-medium text-white truncate">{group.groupName}</h1>
            </header>

            <main className="p-4 space-y-6">
                {/* Hero Card — Pot Value */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-[2rem] bg-zinc-900 border border-white/10 p-6 shadow-2xl shadow-black/50"
                >
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10">
                        <p className="text-zinc-400 text-sm font-medium mb-1">Pot Value</p>
                        <h2 className="text-3xl font-light tracking-tight text-white mb-4">{formatCurrency(potValue)}</h2>

                        <div className="grid grid-cols-3 gap-3 text-center">
                            <div>
                                <p className="text-lg font-semibold text-white">{group.currentPeriod}</p>
                                <p className="text-[10px] text-zinc-500">Current Period</p>
                            </div>
                            <div>
                                <p className="text-lg font-semibold text-white">{group.totalPeriods}</p>
                                <p className="text-[10px] text-zinc-500">Total Periods</p>
                            </div>
                            <div>
                                <p className="text-lg font-semibold text-white">{group.frequency}</p>
                                <p className="text-[10px] text-zinc-500">Frequency</p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-1">
                            <div className="flex justify-between text-xs text-zinc-500">
                                <span>Group Progress</span>
                                <span>{progress}%</span>
                            </div>
                            <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full" style={{ width: `${progress}%` }} />
                            </div>
                        </div>
                    </div>
                </motion.section>

                {/* My Subscription Card */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5"
                >
                    <h3 className="text-sm font-semibold text-zinc-300 mb-4 flex items-center gap-2">
                        <Wallet size={16} className="text-teal-400" />
                        My Subscription
                    </h3>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-zinc-500 text-xs">Units</p>
                            <p className="text-white font-medium">{subscription.units}</p>
                        </div>
                        <div>
                            <p className="text-zinc-500 text-xs">Pattern</p>
                            <p className="text-white font-medium">{subscription.collectionPattern}</p>
                        </div>
                        <div>
                            <p className="text-zinc-500 text-xs">Contribution</p>
                            <p className="text-white font-medium">{formatCurrency(group.contributionAmount * subscription.units)}</p>
                        </div>
                        <div>
                            <p className="text-zinc-500 text-xs">Status</p>
                            <span className={`inline-flex px-2 py-0.5 text-[10px] font-semibold rounded-full ${
                                subscription.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400' :
                                subscription.status === 'CLOSED' ? 'bg-zinc-500/10 text-zinc-400' :
                                'bg-rose-500/10 text-rose-400'
                            }`}>
                                {subscription.status}
                            </span>
                        </div>
                    </div>

                    {/* Payment Progress */}
                    <div className="mt-4 pt-4 border-t border-white/5">
                        <div className="flex justify-between text-xs mb-2">
                            <span className="text-zinc-500">Payment Progress</span>
                            <span className="text-zinc-400">{paymentProgress}%</span>
                        </div>
                        <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-3">
                            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all" style={{ width: `${paymentProgress}%` }} />
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="bg-zinc-950/50 rounded-xl p-2.5">
                                <p className="text-xs text-emerald-400 font-semibold">{formatCurrency(subscription.totalCollected)}</p>
                                <p className="text-[10px] text-zinc-600">Paid</p>
                            </div>
                            <div className="bg-zinc-950/50 rounded-xl p-2.5">
                                <p className="text-xs text-amber-400 font-semibold">{formatCurrency(subscription.pendingAmount)}</p>
                                <p className="text-[10px] text-zinc-600">Pending</p>
                            </div>
                            <div className="bg-zinc-950/50 rounded-xl p-2.5">
                                <p className={`text-xs font-semibold ${subscription.overdueAmount > 0 ? 'text-rose-400' : 'text-zinc-400'}`}>
                                    {formatCurrency(subscription.overdueAmount)}
                                </p>
                                <p className="text-[10px] text-zinc-600">Overdue</p>
                            </div>
                        </div>
                    </div>
                </motion.section>

                {/* Tabs: Payments / Winners */}
                <div>
                    <div className="flex items-center gap-6 border-b border-white/5 pb-2 mb-4">
                        {['payments', 'winners'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className="relative pb-2 -mb-2.5 text-sm font-medium transition-colors"
                            >
                                <span className={activeTab === tab ? 'text-white' : 'text-zinc-500'}>
                                    {tab === 'payments' ? `Payments (${payments.length})` : `Winners (${winners.length})`}
                                </span>
                                {activeTab === tab && (
                                    <motion.div
                                        layoutId="groupTab"
                                        className={`absolute bottom-0 left-0 right-0 h-0.5 ${tab === 'payments' ? 'bg-teal-500' : 'bg-amber-500'}`}
                                    />
                                )}
                            </button>
                        ))}
                    </div>

                    <AnimatePresence mode="wait">
                        {activeTab === 'payments' ? (
                            <motion.div
                                key="payments"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="space-y-2"
                            >
                                {payments.length === 0 ? (
                                    <div className="text-center py-12 text-zinc-500 text-sm">No payments yet</div>
                                ) : (
                                    <>
                                        {displayPayments.map((p: any) => (
                                            <div key={p._id} className="flex items-center justify-between p-3 bg-zinc-900/30 rounded-xl">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-400">
                                                        <ArrowDownLeft size={14} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-zinc-300">Period {p.basePeriodNumber}</p>
                                                        <p className="text-[10px] text-zinc-600">{p.paymentMode} · Seq {p.collectionSequence}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-medium text-emerald-400">{formatCurrency(p.amountPaid)}</p>
                                                    <p className="text-[10px] text-zinc-600">
                                                        {new Date(p.collectedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: '2-digit' })}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                        {payments.length > 10 && (
                                            <button
                                                onClick={() => setShowAllPayments(!showAllPayments)}
                                                className="w-full text-center py-2 text-xs text-teal-400 hover:text-teal-300 flex items-center justify-center gap-1"
                                            >
                                                {showAllPayments ? <><ChevronUp size={14} /> Show less</> : <><ChevronDown size={14} /> Show all {payments.length} payments</>}
                                            </button>
                                        )}
                                    </>
                                )}
                            </motion.div>
                        ) : (
                            <motion.div
                                key="winners"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="space-y-2"
                            >
                                {winners.length === 0 ? (
                                    <div className="text-center py-12 text-zinc-500 text-sm">No winners drawn yet</div>
                                ) : (
                                    winners.map((w: any) => (
                                        <div key={w._id} className="flex items-center justify-between p-3 bg-zinc-900/30 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
                                                    <Trophy size={14} />
                                                </div>
                                                <div>
                                                    <p className="text-sm text-zinc-300">{w.memberId?.name || 'Member'}</p>
                                                    <p className="text-[10px] text-zinc-600">Period {w.basePeriodNumber} · {w.selectionMethod}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-medium text-amber-400">{formatCurrency(w.prizeAmount)}</p>
                                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                                    w.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400' :
                                                    w.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400' :
                                                    'bg-rose-500/10 text-rose-400'
                                                }`}>
                                                    {w.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Group Info */}
                <div className="bg-zinc-900/30 border border-white/5 rounded-2xl p-4">
                    <h3 className="text-xs font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Group Info</h3>
                    <div className="space-y-2.5 text-sm">
                        <InfoRow label="Contribution" value={formatCurrency(group.contributionAmount)} />
                        <InfoRow label="Total Units" value={group.totalUnits} />
                        <InfoRow label="Commission" value={`${group.commissionValue}%`} />
                        <InfoRow label="Start Date" value={new Date(group.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />
                        {group.endDate && <InfoRow label="End Date" value={new Date(group.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />}
                        {group.organisationName && <InfoRow label="Organisation" value={group.organisationName} />}
                    </div>
                </div>
            </main>
        </div>
    );
}

function InfoRow({ label, value }: { label: string; value: any }) {
    return (
        <div className="flex justify-between items-center">
            <span className="text-zinc-500">{label}</span>
            <span className="text-zinc-200 font-medium">{value}</span>
        </div>
    );
}

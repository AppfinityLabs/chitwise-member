'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { usePush } from '@/context/PushContext';
import { useMemberDashboard } from '@/lib/swr';
import { useRouter } from 'next/navigation';
import {
    Wallet,
    ArrowDownLeft,
    Bell,
    X,
    Download,
    AlertTriangle,
    Trophy,
    TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
};

export default function MemberDashboardPage() {
    const { member, loading: authLoading } = useAuth();
    const router = useRouter();
    const {
        isSupported,
        isSubscribed,
        permission,
        isLoading: pushLoading,
        showInstallPrompt,
        subscribe,
        dismissBanner,
        bannerDismissed,
    } = usePush();

    const { data, isLoading } = useMemberDashboard();
    const [activeTab, setActiveTab] = useState<'payments' | 'dues'>('payments');

    const showNotificationBanner =
        member &&
        !bannerDismissed &&
        ((isSupported && !isSubscribed && permission !== 'denied') || showInstallPrompt);

    useEffect(() => {
        if (!authLoading && !member) router.replace('/login');
    }, [member, authLoading, router]);

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 p-6 flex flex-col gap-6">
                <div className="h-10 w-10 bg-zinc-900 rounded-full animate-pulse" />
                <div className="h-48 w-full bg-zinc-900 rounded-3xl animate-pulse" />
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-16 w-full bg-zinc-900/50 rounded-xl animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    const totalPaid = data?.stats.totalPaid || 0;
    const totalPending = data?.stats.totalPending || 0;
    const totalBalance = totalPaid + totalPending;
    const paidPercentage = totalBalance > 0 ? Math.round((totalPaid / totalBalance) * 100) : 0;

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-teal-500/30">
            {/* Top Header */}
            <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-md px-6 py-4 flex justify-between items-center border-b border-white/5">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-500 flex items-center justify-center text-xs font-bold shadow-lg shadow-teal-500/20">
                        {member?.name?.charAt(0) || 'M'}
                    </div>
                    <span className="text-sm font-medium text-zinc-400">Hi, {member?.name?.split(' ')[0] || 'Member'}</span>
                </div>
                <button
                    onClick={() => {
                        if (!isSubscribed && isSupported && permission !== 'denied') {
                            subscribe();
                        } else {
                            router.push('/notifications');
                        }
                    }}
                    className="p-2 rounded-full hover:bg-white/5 transition-colors relative"
                >
                    <Bell size={20} className={isSubscribed ? 'text-teal-400' : 'text-zinc-400'} />
                    {!isSubscribed && isSupported && permission !== 'denied' && (
                        <span className="absolute top-2 right-2 h-2 w-2 bg-rose-500 rounded-full border-2 border-zinc-950" />
                    )}
                </button>
            </header>

            {/* Push Banner */}
            <AnimatePresence>
                {showNotificationBanner && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mx-4 mt-2"
                    >
                        <div className="relative bg-gradient-to-r from-teal-600/20 to-cyan-600/20 border border-teal-500/20 rounded-2xl p-4">
                            <button onClick={dismissBanner} className="absolute top-3 right-3 p-1 rounded-full hover:bg-white/10 text-zinc-400">
                                <X size={14} />
                            </button>
                            {showInstallPrompt ? (
                                <div className="flex items-start gap-3 pr-6">
                                    <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                                        <Download size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-zinc-200">Install ChitWise</p>
                                        <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                                            Tap <span className="text-zinc-200">Share</span> → <span className="text-zinc-200">Add to Home Screen</span>
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-start gap-3 pr-6">
                                    <div className="h-10 w-10 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400 shrink-0">
                                        <Bell size={20} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-zinc-200">Enable Notifications</p>
                                        <p className="text-xs text-zinc-400 mt-0.5">Stay updated with payment reminders & draws</p>
                                        <button
                                            onClick={subscribe}
                                            disabled={pushLoading}
                                            className="mt-2 px-4 py-1.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-medium rounded-full transition-colors disabled:opacity-50"
                                        >
                                            {pushLoading ? 'Enabling...' : 'Enable'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.main
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="p-6 pb-28 space-y-8"
            >
                {/* Hero Card */}
                <motion.section
                    variants={itemVariants}
                    className="relative overflow-hidden rounded-[2rem] bg-zinc-900 border border-white/10 p-6 shadow-2xl shadow-black/50"
                >
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl pointer-events-none mix-blend-screen" />

                    <div className="relative z-10 flex flex-col justify-between h-40">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-zinc-400 text-sm font-medium mb-1">Total Paid</p>
                                <motion.h2
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2, duration: 0.5 }}
                                    className="text-4xl font-light tracking-tight text-white"
                                >
                                    {formatCurrency(totalPaid)}
                                </motion.h2>
                            </div>
                            <div className="bg-teal-500/10 text-teal-400 px-3 py-1 rounded-full text-xs font-medium border border-teal-500/20">
                                {paidPercentage}% paid
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between text-xs text-zinc-500">
                                <span>Progress</span>
                                <span>Total: {formatCurrency(totalBalance)}</span>
                            </div>
                            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${paidPercentage}%` }}
                                    transition={{ duration: 1.5, ease: "easeOut" }}
                                    className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 rounded-full"
                                />
                            </div>
                        </div>
                    </div>
                </motion.section>

                {/* Stats Strip */}
                <motion.section variants={itemVariants} className="flex justify-between gap-3">
                    <Link href="/groups" className="flex-1 bg-zinc-900/50 border border-white/5 p-4 rounded-2xl flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform">
                        <span className="text-2xl font-semibold text-white">{data?.stats.activeGroups || 0}</span>
                        <span className="text-xs text-zinc-500">Groups</span>
                    </Link>
                    <div className="flex-1 bg-zinc-900/50 border border-white/5 p-4 rounded-2xl flex flex-col items-center justify-center gap-1">
                        <span className="text-2xl font-semibold text-amber-400">{data?.stats.totalWins || 0}</span>
                        <span className="text-xs text-zinc-500">Wins</span>
                    </div>
                    <div className="flex-1 bg-zinc-900/50 border border-white/5 p-4 rounded-2xl flex flex-col items-center justify-center gap-1">
                        <span className={`text-2xl font-semibold ${(data?.stats.totalOverdue || 0) > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {(data?.stats.totalOverdue || 0) > 0 ? '!' : '0'}
                        </span>
                        <span className="text-xs text-zinc-500">Overdue</span>
                    </div>
                </motion.section>

                {/* Activity Tabs */}
                <motion.section variants={itemVariants}>
                    <div className="flex items-center gap-6 border-b border-white/5 pb-2 mb-4">
                        {['payments', 'dues'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className="relative pb-2 -mb-2.5 text-sm font-medium transition-colors"
                            >
                                <span className={activeTab === tab ? 'text-white' : 'text-zinc-500'}>
                                    {tab === 'payments' ? 'Recent Payments' : 'Upcoming Dues'}
                                </span>
                                {activeTab === tab && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className={`absolute bottom-0 left-0 right-0 h-0.5 ${tab === 'payments' ? 'bg-teal-500' : 'bg-rose-500'}`}
                                    />
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-3 min-h-[200px]">
                        <AnimatePresence mode="wait">
                            {activeTab === 'payments' ? (
                                <motion.div
                                    key="payments"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-3"
                                >
                                    {!data?.recentPayments?.length ? (
                                        <EmptyState label="No recent payments" />
                                    ) : (
                                        data.recentPayments.map((p: any) => (
                                            <div key={p._id} className="flex items-center justify-between p-3 hover:bg-white/5 rounded-xl transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-zinc-900 flex items-center justify-center border border-white/5 text-teal-400">
                                                        <ArrowDownLeft size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-zinc-200">{p.groupId?.groupName || 'Group'}</p>
                                                        <p className="text-xs text-zinc-500">Period {p.basePeriodNumber}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-medium text-emerald-400">{formatCurrency(p.amountPaid)}</p>
                                                    <p className="text-[10px] text-zinc-600">
                                                        {new Date(p.collectedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="dues"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-3"
                                >
                                    {!data?.upcomingDues?.length ? (
                                        <EmptyState label="All dues cleared!" icon="success" />
                                    ) : (
                                        data.upcomingDues.map((d: any) => (
                                            <Link key={d._id} href={`/groups/${d.groupId}`} className="flex items-center justify-between p-3 hover:bg-white/5 rounded-xl transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-400">
                                                        <AlertTriangle size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-zinc-200">{d.groupName}</p>
                                                        <p className="text-xs text-zinc-500">{d.units} unit{d.units !== 1 ? 's' : ''}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-medium text-rose-400">{formatCurrency(d.overdueAmount)}</p>
                                                    <p className="text-[10px] text-zinc-500">overdue</p>
                                                </div>
                                            </Link>
                                        ))
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <Link href="/payments" className="block text-center text-xs text-zinc-500 mt-3 hover:text-zinc-300 transition-colors">
                        View all payments →
                    </Link>
                </motion.section>
            </motion.main>
        </div>
    );
}

function EmptyState({ label, icon }: { label: string; icon?: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
            <div className="h-12 w-12 rounded-full bg-zinc-900 flex items-center justify-center mb-3 border border-white/5">
                {icon === 'success' ? <TrendingUp size={20} className="text-emerald-500" /> : <Wallet size={20} />}
            </div>
            <p className="text-sm">{label}</p>
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import { notificationsApi } from '@/lib/api';
import {
    Bell,
    ChevronDown,
    AlertTriangle,
    Info,
    Loader2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function timeAgo(dateString: string) {
    const date = new Date(dateString);
    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function MemberNotificationsPage() {
    const [notifications, setNotifications] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [expanded, setExpanded] = useState<string | null>(null);

    useEffect(() => {
        loadNotifications(1);
    }, []);

    async function loadNotifications(pageNum: number) {
        try {
            if (pageNum === 1) setLoading(true);
            else setLoadingMore(true);

            const data = await notificationsApi.history(pageNum);
            if (pageNum === 1) {
                setNotifications(data.notifications);
            } else {
                setNotifications(prev => [...prev, ...data.notifications]);
            }
            setPage(pageNum);
            setTotalPages(data.pagination.pages);
        } catch (error) {
            console.error('Failed to load notifications:', error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-950 p-6">
                <div className="h-8 w-40 bg-zinc-900 rounded-lg animate-pulse mb-6" />
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-20 bg-zinc-900/50 rounded-xl animate-pulse" />)}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-28">
            <header className="sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
                <h1 className="text-lg font-medium text-white">Notifications</h1>
            </header>

            <main className="p-4 space-y-2">
                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                        <div className="h-16 w-16 rounded-full bg-zinc-900 flex items-center justify-center mb-4 border border-white/5">
                            <Bell size={24} />
                        </div>
                        <p className="text-sm font-medium">No notifications</p>
                        <p className="text-xs text-zinc-600 mt-1">You're all caught up!</p>
                    </div>
                ) : (
                    <>
                        {notifications.map((n, idx) => {
                            const isExpanded = expanded === n._id;
                            const isUrgent = n.priority === 'urgent';

                            return (
                                <motion.div
                                    key={n._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.03 }}
                                >
                                    <button
                                        onClick={() => setExpanded(isExpanded ? null : n._id)}
                                        className={`w-full text-left p-4 rounded-xl transition-colors ${
                                            isUrgent ? 'bg-rose-500/5 border border-rose-500/10' : 'bg-zinc-900/30 border border-white/5'
                                        } hover:bg-zinc-900/50`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center mt-0.5 ${
                                                isUrgent ? 'bg-rose-500/10 text-rose-400' : 'bg-teal-500/10 text-teal-400'
                                            }`}>
                                                {isUrgent ? <AlertTriangle size={14} /> : <Info size={14} />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <h3 className="text-sm font-medium text-zinc-200 truncate">{n.title}</h3>
                                                    <span className="text-[10px] text-zinc-600 shrink-0">{timeAgo(n.sentAt)}</span>
                                                </div>
                                                <AnimatePresence>
                                                    {isExpanded ? (
                                                        <motion.p
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: 'auto', opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            className="text-xs text-zinc-400 mt-1 leading-relaxed"
                                                        >
                                                            {n.body}
                                                        </motion.p>
                                                    ) : (
                                                        <p className="text-xs text-zinc-500 mt-0.5 truncate">{n.body}</p>
                                                    )}
                                                </AnimatePresence>
                                                {n.image && isExpanded && (
                                                    <motion.img
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        src={n.image}
                                                        alt=""
                                                        className="mt-2 rounded-lg max-h-40 object-cover"
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                </motion.div>
                            );
                        })}

                        {page < totalPages && (
                            <button
                                onClick={() => loadNotifications(page + 1)}
                                disabled={loadingMore}
                                className="w-full py-3 text-xs text-teal-400 hover:text-teal-300 flex items-center justify-center gap-2"
                            >
                                {loadingMore ? (
                                    <Loader2 size={14} className="animate-spin" />
                                ) : (
                                    <>
                                        <ChevronDown size={14} />
                                        Load more
                                    </>
                                )}
                            </button>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}

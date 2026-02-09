'use client';

import { useAuth } from '@/context/AuthContext';
import {
    Trophy,
    Bell,
    Settings,
    User,
    LogOut,
    ChevronRight,
    Building2,
    Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function MemberMorePage() {
    const { member, logout } = useAuth();

    const getInitials = (name: string) => {
        if (!name) return '';
        return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-28">
            {/* Profile Hero */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-6 pt-10 pb-8 text-center"
            >
                <div className="relative inline-block mb-4">
                    <div className="h-24 w-24 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-2xl font-bold text-white shadow-2xl shadow-teal-500/20">
                        {getInitials(member?.name || '')}
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-teal-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full border-2 border-zinc-950">
                        MEMBER
                    </div>
                </div>
                <h2 className="text-xl font-semibold text-white">{member?.name}</h2>
                <div className="flex items-center justify-center gap-1.5 mt-1">
                    <Building2 size={12} className="text-zinc-500" />
                    <p className="text-sm text-zinc-500">{member?.organisationName || 'Organisation'}</p>
                </div>
                <p className="text-xs text-zinc-600 mt-1">{member?.phone}</p>
            </motion.div>

            {/* Menu Sections */}
            <div className="px-4 space-y-6">
                {/* Main Actions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-2 mb-2">Overview</p>
                    <div className="bg-zinc-900/50 rounded-2xl border border-white/5 overflow-hidden">
                        <MenuItem href="/winners" icon={Trophy} label="My Wins" iconColor="text-amber-400" bgColor="bg-amber-500/10" />
                        <MenuItem href="/payments" icon={Wallet} label="All Payments" iconColor="text-emerald-400" bgColor="bg-emerald-500/10" />
                        <MenuItem href="/notifications" icon={Bell} label="Notifications" iconColor="text-teal-400" bgColor="bg-teal-500/10" />
                    </div>
                </motion.div>

                {/* Settings */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-2 mb-2">Account</p>
                    <div className="bg-zinc-900/50 rounded-2xl border border-white/5 overflow-hidden">
                        <MenuItem href="/profile" icon={User} label="Edit Profile" iconColor="text-teal-400" bgColor="bg-teal-500/10" />
                        <MenuItem href="/settings" icon={Settings} label="Settings" iconColor="text-zinc-400" bgColor="bg-zinc-500/10" />
                    </div>
                </motion.div>

                {/* Logout */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <button
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 py-4 text-rose-400 hover:text-rose-300 hover:bg-rose-500/5 rounded-2xl border border-white/5 transition-colors"
                    >
                        <LogOut size={18} />
                        <span className="text-sm font-medium">Sign Out</span>
                    </button>
                </motion.div>

                {/* Version */}
                <p className="text-center text-[10px] text-zinc-700 pb-4">
                    ChitWise Member v0.1.0
                </p>
            </div>
        </div>
    );
}

function MenuItem({
    href,
    icon: Icon,
    label,
    iconColor,
    bgColor,
}: {
    href: string;
    icon: any;
    label: string;
    iconColor: string;
    bgColor: string;
}) {
    return (
        <Link
            href={href}
            className="flex items-center justify-between px-4 py-3.5 hover:bg-white/5 active:bg-white/5 transition-colors border-b border-white/5 last:border-b-0"
        >
            <div className="flex items-center gap-3">
                <div className={`h-8 w-8 rounded-lg ${bgColor} flex items-center justify-center ${iconColor}`}>
                    <Icon size={16} />
                </div>
                <span className="text-sm text-zinc-200">{label}</span>
            </div>
            <ChevronRight size={16} className="text-zinc-600" />
        </Link>
    );
}

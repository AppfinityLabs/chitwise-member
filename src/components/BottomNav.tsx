'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Home,
    Grid3X3,
    Wallet,
    Menu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
    { href: '/', icon: Home, label: 'Home' },
    { href: '/groups', icon: Grid3X3, label: 'Groups' },
    { href: '/payments', icon: Wallet, label: 'Payments' },
    { href: '/more', icon: Menu, label: 'Me' },
];

export default function AnimatedBottomNav() {
    const pathname = usePathname();

    if (pathname === '/login') return null;

    return (
        <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center pointer-events-none px-4">
            <motion.nav
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", damping: 20, stiffness: 300 }}
                className="pointer-events-auto flex items-center gap-2 p-2 rounded-full bg-zinc-950/90 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/50"
            >
                {navItems.map((item) => {
                    const isActive = pathname === item.href ||
                        (item.href !== '/' && pathname.startsWith(item.href));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="relative"
                        >
                            <motion.div
                                layout
                                transition={{
                                    type: "spring",
                                    bounce: 0.2,
                                    duration: 0.6
                                }}
                                whileTap={{ scale: 0.9 }}
                                className={`
                                    relative flex items-center justify-center rounded-full h-12 px-4 transition-colors
                                    ${isActive
                                        ? 'bg-teal-600 text-white shadow-[0_4px_12px_rgba(20,184,166,0.3)]'
                                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
                                    }
                                `}
                            >
                                <motion.div layout="position">
                                    <item.icon
                                        size={20}
                                        strokeWidth={isActive ? 2.5 : 2}
                                    />
                                </motion.div>

                                <AnimatePresence initial={false}>
                                    {isActive && (
                                        <motion.span
                                            initial={{ width: 0, opacity: 0, marginLeft: 0 }}
                                            animate={{ width: "auto", opacity: 1, marginLeft: 8 }}
                                            exit={{ width: 0, opacity: 0, marginLeft: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="overflow-hidden whitespace-nowrap text-sm font-medium"
                                        >
                                            {item.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </Link>
                    );
                })}
            </motion.nav>
        </div>
    );
}

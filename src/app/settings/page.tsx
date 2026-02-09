'use client';

import { usePush } from '@/context/PushContext';
import {
    ArrowLeft,
    Bell,
    Moon,
    Globe,
    Shield,
    Smartphone,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function MemberSettingsPage() {
    const router = useRouter();
    const {
        isSupported,
        isSubscribed,
        permission,
        isLoading,
        showInstallPrompt,
        isIOSDevice,
        subscribe,
        unsubscribe,
    } = usePush();

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-28">
            <header className="sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-md border-b border-white/5 px-4 py-4 flex items-center gap-4">
                <button onClick={() => router.back()} className="p-2 -ml-2 rounded-full hover:bg-white/5 text-zinc-400 transition-colors">
                    <ArrowLeft size={22} />
                </button>
                <h1 className="text-lg font-medium text-white">Settings</h1>
            </header>

            <main className="p-4 space-y-6">
                {/* Appearance */}
                <div>
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-2 mb-2">Appearance</p>
                    <div className="bg-zinc-900/50 rounded-2xl border border-white/5 overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-4">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-zinc-500/10 flex items-center justify-center text-zinc-400">
                                    <Moon size={16} />
                                </div>
                                <div>
                                    <p className="text-sm text-zinc-200">Dark Mode</p>
                                    <p className="text-[10px] text-zinc-600">Always on</p>
                                </div>
                            </div>
                            <div className="h-6 w-11 bg-teal-600 rounded-full relative">
                                <div className="absolute right-0.5 top-0.5 h-5 w-5 bg-white rounded-full shadow" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notifications */}
                <div>
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-2 mb-2">Notifications</p>
                    <div className="bg-zinc-900/50 rounded-2xl border border-white/5 overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-4">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-400">
                                    <Bell size={16} />
                                </div>
                                <div>
                                    <p className="text-sm text-zinc-200">Push Notifications</p>
                                    <p className="text-[10px] text-zinc-600">
                                        {!isSupported ? 'Not supported' :
                                         permission === 'denied' ? 'Blocked in browser settings' :
                                         showInstallPrompt ? 'Install app first' :
                                         isSubscribed ? 'Enabled' : 'Disabled'}
                                    </p>
                                </div>
                            </div>
                            {isSupported && permission !== 'denied' && !showInstallPrompt && (
                                <button
                                    onClick={() => isSubscribed ? unsubscribe() : subscribe()}
                                    disabled={isLoading}
                                    className={`h-6 w-11 rounded-full relative transition-colors ${isSubscribed ? 'bg-teal-600' : 'bg-zinc-700'}`}
                                >
                                    <div className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-all ${isSubscribed ? 'right-0.5' : 'left-0.5'}`} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* General */}
                <div>
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-2 mb-2">General</p>
                    <div className="bg-zinc-900/50 rounded-2xl border border-white/5 overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-4 border-b border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-zinc-500/10 flex items-center justify-center text-zinc-400">
                                    <Globe size={16} />
                                </div>
                                <div>
                                    <p className="text-sm text-zinc-200">Language</p>
                                    <p className="text-[10px] text-zinc-600">English</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center justify-between px-4 py-4">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-zinc-500/10 flex items-center justify-center text-zinc-400">
                                    <Shield size={16} />
                                </div>
                                <div>
                                    <p className="text-sm text-zinc-200">Privacy & Security</p>
                                    <p className="text-[10px] text-zinc-600">Coming soon</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

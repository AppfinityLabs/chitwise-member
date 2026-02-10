'use client';

import { useState } from 'react';
import { usePush } from '@/context/PushContext';
import { profileApi } from '@/lib/api';
import {
    ArrowLeft,
    Bell,
    Moon,
    Globe,
    Shield,
    Smartphone,
    Lock,
    Loader2,
    CheckCircle2,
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

    // PIN change state
    const [showPinChange, setShowPinChange] = useState(false);
    const [currentPin, setCurrentPin] = useState('');
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [pinLoading, setPinLoading] = useState(false);
    const [pinSuccess, setPinSuccess] = useState(false);
    const [pinError, setPinError] = useState('');

    const handlePinChange = async () => {
        setPinError('');
        if (newPin.length < 4) { setPinError('PIN must be at least 4 digits'); return; }
        if (newPin !== confirmPin) { setPinError('PINs do not match'); return; }
        setPinLoading(true);
        try {
            await profileApi.changePin(currentPin, newPin);
            setPinSuccess(true);
            setCurrentPin(''); setNewPin(''); setConfirmPin('');
            setTimeout(() => { setPinSuccess(false); setShowPinChange(false); }, 2000);
        } catch (err: any) {
            setPinError(err.message || 'Failed to change PIN');
        } finally {
            setPinLoading(false);
        }
    };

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
                                    <p className="text-sm text-zinc-200">Change PIN</p>
                                    <p className="text-[10px] text-zinc-600">Update your login PIN</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowPinChange(!showPinChange)}
                                className="text-xs text-teal-400 font-medium"
                            >
                                {showPinChange ? 'Cancel' : 'Change'}
                            </button>
                        </div>

                        {showPinChange && (
                            <div className="px-4 pb-4 space-y-3">
                                {pinError && (
                                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                                        {pinError}
                                    </div>
                                )}
                                {pinSuccess && (
                                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
                                        <CheckCircle2 size={14} />
                                        PIN changed successfully!
                                    </div>
                                )}
                                <div className="space-y-1">
                                    <label className="text-[10px] text-zinc-500 uppercase tracking-wider">Current PIN</label>
                                    <input
                                        type="password"
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={currentPin}
                                        onChange={e => setCurrentPin(e.target.value)}
                                        className="w-full bg-zinc-800 border border-white/10 text-white rounded-xl py-2.5 px-3 text-sm tracking-[0.5em] text-center focus:outline-none focus:ring-1 focus:ring-teal-500/50"
                                        placeholder="••••"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] text-zinc-500 uppercase tracking-wider">New PIN</label>
                                    <input
                                        type="password"
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={newPin}
                                        onChange={e => setNewPin(e.target.value)}
                                        className="w-full bg-zinc-800 border border-white/10 text-white rounded-xl py-2.5 px-3 text-sm tracking-[0.5em] text-center focus:outline-none focus:ring-1 focus:ring-teal-500/50"
                                        placeholder="••••"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] text-zinc-500 uppercase tracking-wider">Confirm New PIN</label>
                                    <input
                                        type="password"
                                        inputMode="numeric"
                                        maxLength={6}
                                        value={confirmPin}
                                        onChange={e => setConfirmPin(e.target.value)}
                                        className="w-full bg-zinc-800 border border-white/10 text-white rounded-xl py-2.5 px-3 text-sm tracking-[0.5em] text-center focus:outline-none focus:ring-1 focus:ring-teal-500/50"
                                        placeholder="••••"
                                    />
                                </div>
                                <button
                                    onClick={handlePinChange}
                                    disabled={pinLoading || !currentPin || !newPin || !confirmPin}
                                    className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
                                >
                                    {pinLoading ? <Loader2 className="animate-spin" size={16} /> : <Lock size={16} />}
                                    Update PIN
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

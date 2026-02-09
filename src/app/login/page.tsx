'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Loader2, Phone, ShieldCheck, KeyRound } from 'lucide-react';

export default function MemberLoginPage() {
    const { login, loading: authLoading } = useAuth();
    const [phone, setPhone] = useState('');
    const [pin, setPin] = useState(['', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const pinRefs = useRef<(HTMLInputElement | null)[]>([]);

    function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= 10) setPhone(value);
    }

    function handlePinChange(index: number, value: string) {
        if (!/^\d*$/.test(value)) return;

        const newPin = [...pin];
        newPin[index] = value.slice(-1);
        setPin(newPin);

        // Auto-focus next input
        if (value && index < 3) {
            pinRefs.current[index + 1]?.focus();
        }
    }

    function handlePinKeyDown(index: number, e: React.KeyboardEvent) {
        if (e.key === 'Backspace' && !pin[index] && index > 0) {
            pinRefs.current[index - 1]?.focus();
        }
    }

    function handlePinPaste(e: React.ClipboardEvent) {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
        if (pasted.length === 4) {
            setPin(pasted.split(''));
            pinRefs.current[3]?.focus();
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');

        const pinStr = pin.join('');
        if (pinStr.length !== 4) {
            setError('Please enter your 4-digit PIN');
            return;
        }

        setLoading(true);
        try {
            await login(phone, pinStr);
        } catch (err: any) {
            setError(err.message || 'Login failed');
            setLoading(false);
        }
    }

    if (authLoading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
                <div className="h-12 w-12 rounded-full border-2 border-teal-500 border-t-transparent animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Ambient Background Effects */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/20 rounded-full blur-[128px] pointer-events-none opacity-50" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[128px] pointer-events-none opacity-30" />

            <div className="w-full max-w-sm relative z-10">
                {/* Header */}
                <div className="text-center mb-8 space-y-4">
                    <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-tr from-teal-600 to-cyan-600 shadow-[0_0_40px_rgba(20,184,166,0.3)] border border-white/10 mb-2 transform hover:scale-105 transition-transform duration-500">
                        <ShieldCheck className="text-white h-8 w-8" strokeWidth={2} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-white">
                            Welcome
                        </h1>
                        <p className="text-sm text-zinc-500 mt-1">
                            Sign in to your ChitWise account
                        </p>
                    </div>
                </div>

                {/* Form */}
                <div className="bg-zinc-900/40 backdrop-blur-xl border border-white/5 rounded-3xl p-6 shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
                                <div className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                                <span className="text-rose-200 text-xs font-medium">{error}</span>
                            </div>
                        )}

                        {/* Phone Input */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-zinc-400 ml-1">Phone Number</label>
                            <div className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-teal-400 transition-colors">
                                    <Phone size={18} />
                                </div>
                                <input
                                    type="tel"
                                    className="w-full bg-zinc-950/50 border border-white/10 text-white rounded-xl py-3.5 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500/50 transition-all placeholder:text-zinc-700 text-sm shadow-inner tracking-wider"
                                    placeholder="98765 43210"
                                    value={phone}
                                    onChange={handlePhoneChange}
                                    required
                                    maxLength={10}
                                    autoFocus
                                />
                            </div>
                        </div>

                        {/* PIN Input */}
                        <div className="space-y-2.5">
                            <label className="text-xs font-medium text-zinc-400 ml-1 flex items-center gap-1.5">
                                <KeyRound size={12} />
                                4-Digit PIN
                            </label>
                            <div className="flex gap-3 justify-center" onPaste={handlePinPaste}>
                                {pin.map((digit, i) => (
                                    <input
                                        key={i}
                                        ref={(el) => { pinRefs.current[i] = el; }}
                                        type="tel"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handlePinChange(i, e.target.value)}
                                        onKeyDown={(e) => handlePinKeyDown(i, e)}
                                        className="w-14 h-14 text-center text-xl font-bold bg-zinc-950/50 border border-white/10 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500/50 transition-all shadow-inner"
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading || phone.length < 10}
                            className="w-full h-13 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium shadow-[0_4px_20px_rgba(20,184,166,0.3)] flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-40 disabled:cursor-not-allowed py-3.5"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={22} />
                            ) : (
                                <span className="text-sm">Sign In</span>
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-zinc-600 mt-6">
                    Contact your organisation admin for login credentials
                </p>
            </div>
        </div>
    );
}

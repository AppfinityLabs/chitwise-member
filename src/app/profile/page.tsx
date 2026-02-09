'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { profileApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
    ArrowLeft,
    User,
    Phone,
    Mail,
    MapPin,
    Building2,
    ShieldCheck,
    Loader2,
    Check,
} from 'lucide-react';

export default function MemberProfilePage() {
    const router = useRouter();
    const { member } = useAuth();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        name: '',
        email: '',
        address: '',
    });

    useEffect(() => {
        loadProfile();
    }, []);

    async function loadProfile() {
        try {
            const data = await profileApi.get();
            setProfile(data);
            setForm({
                name: data.name || '',
                email: data.email || '',
                address: data.address || '',
            });
        } catch (err) {
            console.error('Failed to load profile:', err);
        } finally {
            setLoading(false);
        }
    }

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setSaved(false);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const updated = await profileApi.update(form);
            setProfile(updated);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (err: any) {
            setError(err.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-950 p-6">
                <div className="h-8 w-24 bg-zinc-900 rounded-lg animate-pulse mb-6" />
                <div className="h-28 w-28 mx-auto bg-zinc-900 rounded-full animate-pulse mb-6" />
                <div className="space-y-4">
                    {[1, 2, 3].map(i => <div key={i} className="h-14 bg-zinc-900/50 rounded-xl animate-pulse" />)}
                </div>
            </div>
        );
    }

    const getInitials = (name: string) => {
        if (!name) return '';
        return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-28">
            <header className="sticky top-0 z-20 bg-zinc-950/80 backdrop-blur-md border-b border-white/5 px-4 py-4 flex items-center gap-4">
                <button onClick={() => router.back()} className="p-2 -ml-2 rounded-full hover:bg-white/5 text-zinc-400 transition-colors">
                    <ArrowLeft size={22} />
                </button>
                <h1 className="text-lg font-medium text-white">My Profile</h1>
            </header>

            <main className="p-6 max-w-lg mx-auto">
                {/* Avatar */}
                <div className="flex flex-col items-center mb-8">
                    <div className="h-24 w-24 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-2xl font-bold text-white shadow-2xl">
                        {getInitials(form.name)}
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                        <Phone size={12} className="text-zinc-500" />
                        <span className="text-sm text-zinc-400">{profile?.phone}</span>
                    </div>
                    {profile?.organisationId && (
                        <div className="mt-1 flex items-center gap-2">
                            <Building2 size={12} className="text-zinc-500" />
                            <span className="text-xs text-zinc-500">{(profile.organisationId as any)?.name || ''}</span>
                        </div>
                    )}
                    <div className="mt-2 flex items-center gap-1.5">
                        <ShieldCheck size={12} className={profile?.kycVerified ? 'text-emerald-400' : 'text-zinc-600'} />
                        <span className={`text-[10px] font-medium ${profile?.kycVerified ? 'text-emerald-400' : 'text-zinc-600'}`}>
                            {profile?.kycVerified ? 'KYC Verified' : 'KYC Pending'}
                        </span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3">
                            <div className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            <span className="text-rose-200 text-xs">{error}</span>
                        </div>
                    )}

                    {/* Name */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-400 ml-1">Full Name</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-teal-400 transition-colors">
                                <User size={18} />
                            </div>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                className="w-full bg-zinc-900 border border-white/5 text-white rounded-xl py-3.5 pl-11 pr-4 focus:outline-none focus:ring-1 focus:ring-teal-500/50 transition-all placeholder:text-zinc-600 shadow-inner"
                                placeholder="Your name"
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-400 ml-1">Email</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-teal-400 transition-colors">
                                <Mail size={18} />
                            </div>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                className="w-full bg-zinc-900 border border-white/5 text-white rounded-xl py-3.5 pl-11 pr-4 focus:outline-none focus:ring-1 focus:ring-teal-500/50 transition-all placeholder:text-zinc-600 shadow-inner"
                                placeholder="your@email.com"
                            />
                        </div>
                    </div>

                    {/* Address */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-400 ml-1">Address</label>
                        <div className="relative group">
                            <div className="absolute left-4 top-4 text-zinc-500 group-focus-within:text-teal-400 transition-colors">
                                <MapPin size={18} />
                            </div>
                            <textarea
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                className="w-full bg-zinc-900 border border-white/5 text-white rounded-xl py-3.5 pl-11 pr-4 focus:outline-none focus:ring-1 focus:ring-teal-500/50 transition-all placeholder:text-zinc-600 min-h-[100px] resize-none shadow-inner"
                                placeholder="Your address..."
                            />
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full h-13 bg-teal-600 hover:bg-teal-500 text-white rounded-2xl font-medium shadow-[0_4px_20px_rgba(20,184,166,0.3)] flex items-center justify-center gap-2 transition-all disabled:opacity-50 py-3.5"
                        >
                            {saving ? (
                                <Loader2 className="animate-spin" size={22} />
                            ) : saved ? (
                                <>
                                    <Check size={18} />
                                    <span>Saved!</span>
                                </>
                            ) : (
                                <span>Save Changes</span>
                            )}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
}

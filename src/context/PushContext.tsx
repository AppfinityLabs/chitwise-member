'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import {
    isPushSupported,
    isStandalone,
    isIOS,
    getPermissionState,
    registerServiceWorker,
    subscribeToPush,
    unsubscribeFromPush,
    isSubscribedToPush,
} from '@/lib/pushNotifications';

interface PushContextType {
    isSupported: boolean;
    isSubscribed: boolean;
    permission: NotificationPermission | 'unsupported';
    isLoading: boolean;
    isInstalled: boolean;
    isIOSDevice: boolean;
    showInstallPrompt: boolean;
    subscribe: () => Promise<boolean>;
    unsubscribe: () => Promise<boolean>;
    dismissBanner: () => void;
    bannerDismissed: boolean;
}

const PushContext = createContext<PushContextType | undefined>(undefined);

export function PushProvider({ children }: { children: ReactNode }) {
    const { member } = useAuth();
    const [isSupported, setIsSupported] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('unsupported');
    const [isLoading, setIsLoading] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);
    const [isIOSDevice, setIsIOSDevice] = useState(false);
    const [bannerDismissed, setBannerDismissed] = useState(false);

    useEffect(() => {
        const supported = isPushSupported();
        setIsSupported(supported);
        setIsInstalled(isStandalone());
        setIsIOSDevice(isIOS());
        setPermission(getPermissionState());

        const dismissed = localStorage.getItem('member-push-banner-dismissed');
        if (dismissed) setBannerDismissed(true);

        if (supported) {
            registerServiceWorker();
        }
    }, []);

    useEffect(() => {
        if (member && isSupported) {
            checkSubscription();
        } else {
            setIsSubscribed(false);
        }
    }, [member, isSupported]);

    useEffect(() => {
        if (member && isSupported && permission === 'granted') {
            checkAndAutoSubscribe();
        }
    }, [member, isSupported, permission]);

    async function checkSubscription() {
        const subscribed = await isSubscribedToPush();
        setIsSubscribed(subscribed);
    }

    async function checkAndAutoSubscribe() {
        const subscribed = await isSubscribedToPush();
        if (!subscribed) {
            await subscribeToPush();
            setIsSubscribed(await isSubscribedToPush());
        } else {
            setIsSubscribed(true);
        }
    }

    const subscribe = useCallback(async () => {
        setIsLoading(true);
        try {
            const subscription = await subscribeToPush();
            const success = subscription !== null;
            setIsSubscribed(success);
            setPermission(getPermissionState());
            return success;
        } catch (error) {
            console.error('Subscribe error:', error);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const unsubscribe = useCallback(async () => {
        setIsLoading(true);
        try {
            const success = await unsubscribeFromPush();
            if (success) setIsSubscribed(false);
            return success;
        } catch (error) {
            console.error('Unsubscribe error:', error);
            return false;
        } finally {
            setIsLoading(false);
        }
    }, []);

    const dismissBanner = useCallback(() => {
        setBannerDismissed(true);
        localStorage.setItem('member-push-banner-dismissed', 'true');
    }, []);

    const showInstallPrompt = isIOSDevice && !isInstalled;

    return (
        <PushContext.Provider
            value={{
                isSupported,
                isSubscribed,
                permission,
                isLoading,
                isInstalled,
                isIOSDevice,
                showInstallPrompt,
                subscribe,
                unsubscribe,
                dismissBanner,
                bannerDismissed,
            }}
        >
            {children}
        </PushContext.Provider>
    );
}

export function usePush() {
    const context = useContext(PushContext);
    if (context === undefined) {
        throw new Error('usePush must be used within a PushProvider');
    }
    return context;
}

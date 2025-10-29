'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Interruption, InterruptionSource } from '@/types';
import {
    loadInterruptions,
    saveInterruptions,
} from '@/lib/storage/localStorage';

interface InterruptionContextValue {
    interruptions: Interruption[];
    isLoading: boolean;
    error: string | null;
    createInterruption: (source: InterruptionSource, notes: string) => void;
    updateInterruption: (id: string, updates: Partial<Pick<Interruption, 'source' | 'notes'>>) => void;
    deleteInterruption: (id: string) => void;
    getInterruptionById: (id: string) => Interruption | undefined;
}

const InterruptionContext = createContext<InterruptionContextValue | undefined>(undefined);

export const InterruptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [interruptions, setInterruptions] = useState<Interruption[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Load interruptions from localStorage on mount
    useEffect(() => {
        try {
            const loaded = loadInterruptions();
            setInterruptions(loaded);
            setIsLoading(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load interruptions');
            setIsLoading(false);
        }
    }, []);

    // Save interruptions to localStorage whenever they change
    useEffect(() => {
        if (!isLoading) {
            try {
                saveInterruptions(interruptions);
                setError(null);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to save interruptions');
            }
        }
    }, [interruptions, isLoading]);

    const createInterruption = useCallback((source: InterruptionSource, notes: string) => {
        const now = new Date().toISOString();
        const newInterruption: Interruption = {
            id: crypto.randomUUID(),
            timestamp: now,
            source,
            notes,
            createdAt: now,
            updatedAt: now,
        };

        setInterruptions((prev) => [...prev, newInterruption]);
    }, []);

    const updateInterruption = useCallback((
        id: string,
        updates: Partial<Pick<Interruption, 'source' | 'notes'>>
    ) => {
        setInterruptions((prev) =>
            prev.map((interruption) =>
                interruption.id === id
                    ? { ...interruption, ...updates, updatedAt: new Date().toISOString() }
                    : interruption
            )
        );
    }, []);

    const deleteInterruption = useCallback((id: string) => {
        setInterruptions((prev) => prev.filter((interruption) => interruption.id !== id));
    }, []);

    const getInterruptionById = useCallback(
        (id: string) => interruptions.find((interruption) => interruption.id === id),
        [interruptions]
    );

    const value: InterruptionContextValue = {
        interruptions,
        isLoading,
        error,
        createInterruption,
        updateInterruption,
        deleteInterruption,
        getInterruptionById,
    };

    return (
        <InterruptionContext.Provider value={value}>
            {children}
        </InterruptionContext.Provider>
    );
};

export const useInterruptionContext = (): InterruptionContextValue => {
    const context = useContext(InterruptionContext);
    if (context === undefined) {
        throw new Error('useInterruptionContext must be used within an InterruptionProvider');
    }
    return context;
};

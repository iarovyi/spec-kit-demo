'use client';

import React, { useState } from 'react';
import { useInterruptionContext } from '@/contexts/InterruptionContext';
import { useToast } from '@/contexts/ToastContext';
import { InterruptionSource, INTERRUPTION_SOURCE_LABELS } from '@/types';

export const InterruptionForm: React.FC = () => {
    const { createInterruption } = useInterruptionContext();
    const { showToast } = useToast();
    const [source, setSource] = useState<InterruptionSource>(InterruptionSource.OTHER);
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            createInterruption(source, notes);
            // Reset form
            setSource(InterruptionSource.OTHER);
            setNotes('');
            showToast('Interruption logged successfully', 'success');
        } catch (error) {
            console.error('Failed to create interruption:', error);
            showToast('Failed to log interruption', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">Log Interruption</h2>

            <div className="mb-4">
                <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-2">
                    Source <span className="text-red-500">*</span>
                </label>
                <select
                    id="source"
                    value={source}
                    onChange={(e) => setSource(e.target.value as InterruptionSource)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-900 bg-white"
                    required
                    disabled={isSubmitting}
                >
                    {Object.entries(INTERRUPTION_SOURCE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </select>
            </div>

            <div className="mb-4">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                </label>
                <textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 placeholder:text-gray-500"
                    rows={3}
                    placeholder="Optional: Add context or details about this interruption"
                    disabled={isSubmitting}
                    maxLength={1000}
                />
                <p className="text-xs text-gray-500 mt-1">{notes.length}/1000 characters</p>
            </div>

            <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                {isSubmitting ? 'Logging...' : 'Log Interruption'}
            </button>
        </form>
    );
};

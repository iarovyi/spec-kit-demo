'use client';

import React, { useState } from 'react';
import { useInterruptionContext } from '@/contexts/InterruptionContext';
import { Interruption, InterruptionSource, INTERRUPTION_SOURCE_LABELS } from '@/types';

interface InterruptionItemProps {
    interruption: Interruption;
}

export const InterruptionItem: React.FC<InterruptionItemProps> = ({ interruption }) => {
    const { updateInterruption, deleteInterruption } = useInterruptionContext();
    const [isEditing, setIsEditing] = useState(false);
    const [editSource, setEditSource] = useState<InterruptionSource>(interruption.source);
    const [editNotes, setEditNotes] = useState(interruption.notes);

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    const handleSave = () => {
        updateInterruption(interruption.id, {
            source: editSource,
            notes: editNotes,
        });
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditSource(interruption.source);
        setEditNotes(interruption.notes);
        setIsEditing(false);
    };

    const handleDelete = () => {
        if (window.confirm('Are you sure you want to delete this interruption?')) {
            deleteInterruption(interruption.id);
        }
    };

    if (isEditing) {
        return (
            <div className="bg-white rounded-lg shadow-md p-4 mb-3 border-l-4 border-yellow-500">
                <div className="mb-3">
                    <label htmlFor={`edit-source-${interruption.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                        Source
                    </label>
                    <select
                        id={`edit-source-${interruption.id}`}
                        value={editSource}
                        onChange={(e) => setEditSource(e.target.value as InterruptionSource)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                        {Object.entries(INTERRUPTION_SOURCE_LABELS).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="mb-3">
                    <label htmlFor={`edit-notes-${interruption.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                        Notes
                    </label>
                    <textarea
                        id={`edit-notes-${interruption.id}`}
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                        rows={2}
                        maxLength={500}
                    />
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={handleSave}
                        className="flex-1 bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                    >
                        Save
                    </button>
                    <button
                        onClick={handleCancel}
                        className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-md p-4 mb-3 border-l-4 border-red-500">
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="font-semibold text-lg text-gray-900">
                        {INTERRUPTION_SOURCE_LABELS[interruption.source]}
                    </h3>
                    <p className="text-sm text-gray-500">{formatTime(interruption.timestamp)}</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsEditing(true)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium focus:outline-none focus:underline"
                        aria-label="Edit interruption"
                    >
                        Edit
                    </button>
                    <button
                        onClick={handleDelete}
                        className="text-red-600 hover:text-red-800 text-sm font-medium focus:outline-none focus:underline"
                        aria-label="Delete interruption"
                    >
                        Delete
                    </button>
                </div>
            </div>

            {interruption.notes && (
                <p className="text-gray-700 text-sm whitespace-pre-wrap">{interruption.notes}</p>
            )}

            {interruption.updatedAt !== interruption.createdAt && (
                <p className="text-xs text-gray-400 mt-2">
                    Edited {formatTime(interruption.updatedAt)}
                </p>
            )}
        </div>
    );
};

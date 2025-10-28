'use client';

import { useState } from 'react';
import { useImpediments } from '@/lib/hooks/useImpediments';
import { ImpedimentList } from '@/components/impediments/ImpedimentList';
import { ImpedimentForm, type ImpedimentFormData } from '@/components/impediments/ImpedimentForm';
import type { Impediment } from '@/types';
import Link from 'next/link';
import { canDeleteImpediment } from '@/lib/validation/impedimentValidation';

export default function ImpedimentsPage() {
    const {
        impediments,
        createImpediment,
        updateImpediment,
        deleteImpediment,
        resolveImpediment,
        reopenImpediment,
    } = useImpediments();

    const [showForm, setShowForm] = useState(false);
    const [editingImpediment, setEditingImpediment] = useState<Impediment | undefined>(undefined);
    const [error, setError] = useState<string | null>(null);
    const [resolvingId, setResolvingId] = useState<string | null>(null);
    const [resolutionNotes, setResolutionNotes] = useState('');

    // Build linked task counts map
    const linkedTaskCounts = new Map<string, number>();
    impediments.forEach(imp => {
        linkedTaskCounts.set(imp.id, imp.linkedTaskIds.length);
    });

    const handleCreateImpediment = (data: ImpedimentFormData) => {
        const result = createImpediment(data);
        if (result.success) {
            setShowForm(false);
            setError(null);
        } else {
            setError(result.error || 'Failed to create impediment');
        }
    };

    const handleUpdateImpediment = (data: ImpedimentFormData) => {
        if (!editingImpediment) return;

        const result = updateImpediment(editingImpediment.id, data);
        if (result.success) {
            setEditingImpediment(undefined);
            setError(null);
        } else {
            setError(result.error || 'Failed to update impediment');
        }
    };

    const handleEdit = (impediment: Impediment) => {
        setEditingImpediment(impediment);
        setShowForm(false);
    };

    const handleResolve = (id: string) => {
        setResolvingId(id);
    };

    const confirmResolve = () => {
        if (!resolvingId) return;
        resolveImpediment(resolvingId, resolutionNotes);
        setResolvingId(null);
        setResolutionNotes('');
    };

    const handleReopen = (id: string) => {
        if (confirm('Are you sure you want to reopen this impediment?')) {
            reopenImpediment(id);
        }
    };

    const handleDelete = (id: string) => {
        const impediment = impediments.find(i => i.id === id);
        if (!impediment) return;

        const linkedTaskCount = impediment.linkedTaskIds.length;
        const validation = canDeleteImpediment(impediment, linkedTaskCount);

        let message = 'Are you sure you want to delete this impediment?';
        if (validation.warning) {
            message += `\n\n${validation.warning}`;
        }

        if (confirm(message)) {
            deleteImpediment(id);
        }
    };

    const handleCancelForm = () => {
        setShowForm(false);
        setEditingImpediment(undefined);
        setError(null);
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/"
                        className="inline-flex items-center text-sm text-foreground/60 hover:text-foreground mb-4"
                    >
                        ← Back to Dashboard
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Impediments</h1>
                            <p className="text-foreground/70">
                                Track blockers and obstacles with severity levels
                            </p>
                        </div>
                        <div className="text-sm text-foreground/60">
                            <div>
                                <span className="font-medium">{impediments.filter(i => !i.resolved).length}</span> active
                            </div>
                            <div>
                                <span className="font-medium">{impediments.filter(i => i.resolved).length}</span> resolved
                            </div>
                        </div>
                    </div>
                </div>

                {/* Error message */}
                {error && (
                    <div className="mb-4 p-4 bg-red-100 border border-red-300 rounded-lg text-red-800" role="alert">
                        {error}
                    </div>
                )}

                {/* Resolution modal */}
                {resolvingId && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-background rounded-lg p-6 max-w-md w-full border-2 border-foreground/20">
                            <h3 className="text-lg font-semibold mb-4">Resolve Impediment</h3>
                            <label htmlFor="resolution-notes" className="block text-sm font-medium mb-2">
                                Resolution Notes (optional)
                            </label>
                            <textarea
                                id="resolution-notes"
                                value={resolutionNotes}
                                onChange={(e) => setResolutionNotes(e.target.value)}
                                placeholder="Describe how the impediment was resolved..."
                                rows={4}
                                maxLength={1000}
                                className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-2 focus:ring-signal/50 resize-y mb-4"
                            />
                            <div className="flex gap-3">
                                <button
                                    onClick={confirmResolve}
                                    className="px-4 py-2 bg-green-500 text-white rounded font-medium hover:bg-green-600 transition"
                                >
                                    Resolve
                                </button>
                                <button
                                    onClick={() => {
                                        setResolvingId(null);
                                        setResolutionNotes('');
                                    }}
                                    className="px-4 py-2 bg-foreground/10 rounded font-medium hover:bg-foreground/20 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Impediment form */}
                {(showForm || editingImpediment) && (
                    <div className="mb-8 p-6 bg-foreground/5 rounded-lg border-2 border-foreground/10">
                        <h2 className="text-xl font-semibold mb-4">
                            {editingImpediment ? 'Edit Impediment' : 'Create New Impediment'}
                        </h2>
                        <ImpedimentForm
                            impediment={editingImpediment}
                            onSubmit={editingImpediment ? handleUpdateImpediment : handleCreateImpediment}
                            onCancel={handleCancelForm}
                            submitLabel={editingImpediment ? 'Update Impediment' : 'Create Impediment'}
                        />
                    </div>
                )}

                {/* Add impediment button */}
                {!showForm && !editingImpediment && (
                    <div className="mb-6">
                        <button
                            onClick={() => setShowForm(true)}
                            className="px-6 py-3 bg-signal text-white rounded-lg font-medium hover:bg-signal-dark transition focus:outline-none focus:ring-2 focus:ring-signal/50"
                        >
                            + Add Impediment
                        </button>
                    </div>
                )}

                {/* Impediment list */}
                <ImpedimentList
                    impediments={impediments}
                    linkedTaskCounts={linkedTaskCounts}
                    onResolve={handleResolve}
                    onReopen={handleReopen}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    emptyMessage="No impediments tracked. Create one if you encounter blockers!"
                />
            </div>
        </div>
    );
}

'use client';

import type { Impediment } from '@/types';
import { ImpedimentItem } from './ImpedimentItem';

interface ImpedimentListProps {
    impediments: Impediment[];
    linkedTaskCounts?: Map<string, number>;
    onResolve?: (id: string) => void;
    onReopen?: (id: string) => void;
    onEdit?: (impediment: Impediment) => void;
    onDelete?: (id: string) => void;
    emptyMessage?: string;
    showResolved?: boolean;
}

export function ImpedimentList({
    impediments,
    linkedTaskCounts = new Map(),
    onResolve,
    onReopen,
    onEdit,
    onDelete,
    emptyMessage = 'No impediments found',
    showResolved = true,
}: ImpedimentListProps) {
    // Separate active and resolved impediments
    const activeImpediments = impediments.filter(i => !i.resolved);
    const resolvedImpediments = impediments.filter(i => i.resolved);

    // Sort active impediments by severity (High > Medium > Low)
    const severityOrder = { High: 0, Medium: 1, Low: 2 };
    const sortedActiveImpediments = [...activeImpediments].sort((a, b) => {
        const severityDiff = severityOrder[a.severity] - severityOrder[b.severity];
        if (severityDiff !== 0) return severityDiff;
        // Then by creation date (newest first)
        return b.createdAt.localeCompare(a.createdAt);
    });

    // Sort resolved impediments by resolution date (most recent first)
    const sortedResolvedImpediments = [...resolvedImpediments].sort((a, b) => {
        if (!a.resolvedAt || !b.resolvedAt) return 0;
        return b.resolvedAt.localeCompare(a.resolvedAt);
    });

    if (impediments.length === 0) {
        return (
            <div className="text-center py-12 text-foreground/60">
                <p className="text-lg">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Active impediments */}
            {sortedActiveImpediments.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground/70 uppercase tracking-wide flex items-center gap-2">
                        <span>⚠️ Active Impediments ({sortedActiveImpediments.length})</span>
                    </h3>
                    <div className="space-y-3">
                        {sortedActiveImpediments.map(impediment => (
                            <ImpedimentItem
                                key={impediment.id}
                                impediment={impediment}
                                linkedTaskCount={linkedTaskCounts.get(impediment.id) || 0}
                                onResolve={onResolve}
                                onReopen={onReopen}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Resolved impediments */}
            {showResolved && sortedResolvedImpediments.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">
                        Resolved Impediments ({sortedResolvedImpediments.length})
                    </h3>
                    <div className="space-y-3">
                        {sortedResolvedImpediments.map(impediment => (
                            <ImpedimentItem
                                key={impediment.id}
                                impediment={impediment}
                                linkedTaskCount={linkedTaskCounts.get(impediment.id) || 0}
                                onResolve={onResolve}
                                onReopen={onReopen}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

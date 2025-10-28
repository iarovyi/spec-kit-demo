'use client';

import type { Impediment } from '@/types';
import { formatDisplayDate } from '@/lib/utils/dateUtils';

interface ImpedimentItemProps {
    impediment: Impediment;
    linkedTaskCount?: number;
    onResolve?: (id: string) => void;
    onReopen?: (id: string) => void;
    onEdit?: (impediment: Impediment) => void;
    onDelete?: (id: string) => void;
}

const severityColors = {
    High: 'bg-red-100 dark:bg-red-950/30 border-red-500 text-red-800 dark:text-red-200',
    Medium: 'bg-orange-100 dark:bg-orange-950/30 border-orange-500 text-orange-800 dark:text-orange-200',
    Low: 'bg-yellow-100 dark:bg-yellow-950/30 border-yellow-500 text-yellow-800 dark:text-yellow-200',
};

const severityBadgeColors = {
    High: 'bg-red-500 text-white',
    Medium: 'bg-orange-500 text-white',
    Low: 'bg-yellow-500 text-black',
};

export function ImpedimentItem({
    impediment,
    linkedTaskCount = 0,
    onResolve,
    onReopen,
    onEdit,
    onDelete,
}: ImpedimentItemProps) {
    return (
        <div
            className={`
        p-4 rounded-lg border-2 transition-all
        ${impediment.resolved
                    ? 'border-green-500 bg-green-50 dark:bg-green-950/20 opacity-70'
                    : severityColors[impediment.severity]
                }
      `}
        >
            <div className="flex items-start gap-3">
                {/* Severity badge */}
                <div
                    className={`
            px-3 py-1 rounded-full text-xs font-bold uppercase
            ${severityBadgeColors[impediment.severity]}
          `}
                >
                    {impediment.severity}
                </div>

                <div className="flex-1 min-w-0">
                    {/* Description */}
                    <p
                        className={`
              text-base mb-2 whitespace-pre-wrap
              ${impediment.resolved ? 'line-through text-foreground/60' : 'text-foreground'}
            `}
                    >
                        {impediment.description}
                    </p>

                    {/* Resolution notes */}
                    {impediment.resolved && impediment.resolutionNotes && (
                        <div className="mb-2 p-2 bg-green-100 dark:bg-green-900/20 rounded border border-green-300 dark:border-green-700">
                            <p className="text-sm text-green-800 dark:text-green-200">
                                <strong>Resolution:</strong> {impediment.resolutionNotes}
                            </p>
                        </div>
                    )}

                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-foreground/60">
                        {/* Linked tasks count */}
                        {linkedTaskCount > 0 && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 font-medium">
                                🔗 {linkedTaskCount} {linkedTaskCount === 1 ? 'task' : 'tasks'}
                            </span>
                        )}

                        {/* Resolved date */}
                        {impediment.resolved && impediment.resolvedAt && (
                            <span className="text-green-600 dark:text-green-400">
                                ✓ Resolved {formatDisplayDate(impediment.resolvedAt)}
                            </span>
                        )}

                        {/* Created date */}
                        {!impediment.resolved && (
                            <span>Created {formatDisplayDate(impediment.createdAt)}</span>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col items-end gap-2">
                    {!impediment.resolved ? (
                        <>
                            {onResolve && (
                                <button
                                    onClick={() => onResolve(impediment.id)}
                                    className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition"
                                    aria-label={`Resolve "${impediment.description}"`}
                                >
                                    Resolve
                                </button>
                            )}
                            {onEdit && (
                                <button
                                    onClick={() => onEdit(impediment)}
                                    className="px-3 py-1 text-sm text-foreground/70 hover:text-foreground hover:bg-foreground/10 rounded transition"
                                    aria-label={`Edit "${impediment.description}"`}
                                >
                                    Edit
                                </button>
                            )}
                        </>
                    ) : (
                        onReopen && (
                            <button
                                onClick={() => onReopen(impediment.id)}
                                className="px-3 py-1 text-sm text-orange-600 hover:text-orange-700 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded transition"
                                aria-label={`Reopen "${impediment.description}"`}
                            >
                                Reopen
                            </button>
                        )
                    )}
                    {onDelete && (
                        <button
                            onClick={() => onDelete(impediment.id)}
                            className="px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition"
                            aria-label={`Delete "${impediment.description}"`}
                        >
                            Delete
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

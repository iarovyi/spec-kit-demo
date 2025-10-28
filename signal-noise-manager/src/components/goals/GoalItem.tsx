'use client';

import type { Goal } from '@/types';
import { formatDisplayDate } from '@/lib/utils/dateUtils';

interface GoalItemProps {
    goal: Goal;
    incompleteTaskCount?: number;
    onToggleComplete: (id: string) => void;
    onEdit?: (goal: Goal) => void;
    onDelete?: (id: string) => void;
}

export function GoalItem({
    goal,
    incompleteTaskCount = 0,
    onToggleComplete,
    onEdit,
    onDelete,
}: GoalItemProps) {
    return (
        <div
            className={`
        p-4 rounded-lg border-2 transition-all
        ${goal.completed ? 'border-green-500 bg-green-50 dark:bg-green-950/20' : 'border-foreground/20 bg-foreground/5'}
      `}
        >
            <div className="flex items-start gap-3">
                {/* Completion checkbox */}
                <input
                    type="checkbox"
                    checked={goal.completed}
                    onChange={() => onToggleComplete(goal.id)}
                    className="mt-1 h-5 w-5 rounded cursor-pointer"
                    aria-label={`Mark "${goal.title}" as ${goal.completed ? 'incomplete' : 'complete'}`}
                />

                <div className="flex-1 min-w-0">
                    {/* Title */}
                    <h3
                        className={`
              text-lg font-semibold mb-1
              ${goal.completed ? 'line-through text-foreground/60' : 'text-foreground'}
            `}
                    >
                        {goal.title}
                    </h3>

                    {/* Description */}
                    {goal.description && (
                        <p className="text-sm text-foreground/70 mb-2 whitespace-pre-wrap">
                            {goal.description}
                        </p>
                    )}

                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-foreground/60">
                        {/* Task count badge */}
                        {incompleteTaskCount > 0 && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 font-medium">
                                {incompleteTaskCount} {incompleteTaskCount === 1 ? 'task' : 'tasks'}
                            </span>
                        )}

                        {/* Completed date */}
                        {goal.completed && goal.completedAt && (
                            <span className="text-green-600 dark:text-green-400">
                                ✓ Completed {formatDisplayDate(goal.completedAt)}
                            </span>
                        )}

                        {/* Created date */}
                        {!goal.completed && (
                            <span>Created {formatDisplayDate(goal.createdAt)}</span>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                    {onEdit && !goal.completed && (
                        <button
                            onClick={() => onEdit(goal)}
                            className="px-3 py-1 text-sm text-foreground/70 hover:text-foreground hover:bg-foreground/10 rounded transition"
                            aria-label={`Edit "${goal.title}"`}
                        >
                            Edit
                        </button>
                    )}
                    {onDelete && (
                        <button
                            onClick={() => onDelete(goal.id)}
                            className="px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition"
                            aria-label={`Delete "${goal.title}"`}
                        >
                            Delete
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

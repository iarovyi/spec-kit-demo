'use client';

import type { Task } from '@/types';
import { formatDisplayDate, isPast } from '@/lib/utils/dateUtils';
import { isPastIncompleteSignal } from '@/lib/utils/signalLimit';

interface TaskItemProps {
    task: Task;
    onToggleComplete: (id: string) => void;
    onEdit?: (task: Task) => void;
    onDelete?: (id: string) => void;
}

export function TaskItem({ task, onToggleComplete, onEdit, onDelete }: TaskItemProps) {
    const isSignal = task.categorization === 'signal';
    const isPastIncomplete = isPastIncompleteSignal(task);

    return (
        <div
            className={`
        p-4 rounded-lg border-2 transition-all
        ${isSignal
                    ? isPastIncomplete
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/20'
                        : 'border-signal bg-white dark:bg-signal/5'
                    : 'border-noise-light bg-white dark:bg-noise/5'
                }
        ${task.completed ? 'opacity-60' : ''}
      `}
        >
            <div className="flex items-start gap-3">
                {/* Completion checkbox */}
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleComplete(task.id)}
                    className="mt-1 h-5 w-5 rounded cursor-pointer"
                    aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
                />

                <div className="flex-1 min-w-0">
                    {/* Title */}
                    <h3
                        className={`
              text-lg font-semibold
              ${task.completed ? 'line-through text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-gray-100'}
            `}
                    >
                        {task.title}
                    </h3>

                    {/* Description */}
                    {task.description && (
                        <p className="mt-1 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                            {task.description}
                        </p>
                    )}

                    {/* Metadata */}
                    <div className="mt-2 flex flex-wrap gap-2 text-sm">
                        {/* Signal/Noise badge */}
                        <span
                            className={`
                inline-flex items-center px-2 py-0.5 rounded font-medium
                ${isSignal
                                    ? 'bg-signal text-white'
                                    : 'bg-noise text-white'
                                }
              `}
                            aria-label={`Task category: ${task.categorization}`}
                        >
                            {isSignal ? '⚡ Signal' : '📋 Noise'}
                        </span>

                        {/* Past incomplete signal indicator */}
                        {isPastIncomplete && (
                            <span
                                className="inline-flex items-center px-2 py-0.5 rounded font-medium bg-orange-600 text-white"
                                title="Past signal not completed - does not affect today's limit"
                            >
                                ⏱️ Past
                            </span>
                        )}

                        {/* Blocked indicator */}
                        {task.linkedImpedimentIds && task.linkedImpedimentIds.length > 0 && (
                            <span
                                className="inline-flex items-center px-2 py-0.5 rounded font-medium bg-red-600 text-white"
                                title={`Blocked by ${task.linkedImpedimentIds.length} impediment(s)`}
                            >
                                🚫 Blocked
                            </span>
                        )}
                        {/* Date */}
                        {task.assignedDate && (
                            <span className="text-foreground/60">
                                📅 {formatDisplayDate(task.assignedDate)}
                            </span>
                        )}

                        {/* Completed timestamp */}
                        {task.completed && task.completedAt && (
                            <span className="text-foreground/60">
                                ✓ Completed {new Date(task.completedAt).toLocaleDateString()}
                            </span>
                        )}
                    </div>
                </div>

                {/* Action buttons */}
                <div className="flex gap-2">
                    {onEdit && !task.completed && (
                        <button
                            onClick={() => onEdit(task)}
                            className="px-3 py-1 text-sm rounded bg-background hover:bg-foreground/10 transition"
                            aria-label={`Edit task "${task.title}"`}
                        >
                            Edit
                        </button>
                    )}

                    {onDelete && (
                        <button
                            onClick={() => onDelete(task.id)}
                            className="px-3 py-1 text-sm rounded bg-red-100 text-red-700 hover:bg-red-200 transition"
                            aria-label={`Delete task "${task.title}"`}
                        >
                            Delete
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

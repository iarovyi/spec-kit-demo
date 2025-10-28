'use client';

import type { Task } from '@/types';
import { TaskItem } from './TaskItem';

interface TaskListProps {
    tasks: Task[];
    onToggleComplete: (id: string) => void;
    onEdit?: (task: Task) => void;
    onDelete?: (id: string) => void;
    emptyMessage?: string;
    showCompleted?: boolean;
    showUnscheduledSection?: boolean; // New prop to show unscheduled separately
}

export function TaskList({
    tasks,
    onToggleComplete,
    onEdit,
    onDelete,
    emptyMessage = 'No tasks found',
    showCompleted = true,
    showUnscheduledSection = false,
}: TaskListProps) {
    // Separate unscheduled, active, and completed tasks
    const unscheduledTasks = showUnscheduledSection
        ? tasks.filter(t => !t.completed && t.assignedDate === null)
        : [];
    const scheduledTasks = showUnscheduledSection
        ? tasks.filter(t => t.assignedDate !== null)
        : tasks;

    const activeTasks = scheduledTasks.filter(t => !t.completed);
    const completedTasks = scheduledTasks.filter(t => t.completed);

    // Sort active tasks: signals first, then by date
    const sortedActiveTasks = [...activeTasks].sort((a, b) => {
        // Signals before noise
        if (a.categorization === 'signal' && b.categorization !== 'signal') return -1;
        if (a.categorization !== 'signal' && b.categorization === 'signal') return 1;

        // Then by date (earliest first, null dates last)
        if (a.assignedDate === null && b.assignedDate === null) return 0;
        if (a.assignedDate === null) return 1;
        if (b.assignedDate === null) return -1;
        return a.assignedDate.localeCompare(b.assignedDate);
    });

    // Sort completed tasks by completion date (most recent first)
    const sortedCompletedTasks = [...completedTasks].sort((a, b) => {
        if (!a.completedAt || !b.completedAt) return 0;
        return b.completedAt.localeCompare(a.completedAt);
    });

    if (tasks.length === 0) {
        return (
            <div className="text-center py-12 text-foreground/60">
                <p className="text-lg">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Unscheduled tasks (if enabled) */}
            {showUnscheduledSection && unscheduledTasks.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground/70 uppercase tracking-wide flex items-center gap-2">
                        <span>📌 Unscheduled Tasks ({unscheduledTasks.length})</span>
                    </h3>
                    <div className="space-y-3 bg-amber-50/50 dark:bg-amber-950/20 p-4 rounded-lg border border-amber-200/50 dark:border-amber-800/30">
                        {unscheduledTasks.map(task => (
                            <TaskItem
                                key={task.id}
                                task={task}
                                onToggleComplete={onToggleComplete}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Active tasks */}
            {sortedActiveTasks.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">
                        Active Tasks ({sortedActiveTasks.length})
                    </h3>
                    <div className="space-y-3">
                        {sortedActiveTasks.map(task => (
                            <TaskItem
                                key={task.id}
                                task={task}
                                onToggleComplete={onToggleComplete}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Completed tasks */}
            {showCompleted && sortedCompletedTasks.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">
                        Completed Tasks ({sortedCompletedTasks.length})
                    </h3>
                    <div className="space-y-3">
                        {sortedCompletedTasks.map(task => (
                            <TaskItem
                                key={task.id}
                                task={task}
                                onToggleComplete={onToggleComplete}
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

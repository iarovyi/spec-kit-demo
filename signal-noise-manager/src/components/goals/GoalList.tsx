'use client';

import type { Goal } from '@/types';
import { GoalItem } from './GoalItem';

interface GoalListProps {
    goals: Goal[];
    incompleteTaskCounts?: Map<string, number>;
    onToggleComplete: (id: string) => void;
    onEdit?: (goal: Goal) => void;
    onDelete?: (id: string) => void;
    emptyMessage?: string;
    showCompleted?: boolean;
}

export function GoalList({
    goals,
    incompleteTaskCounts = new Map(),
    onToggleComplete,
    onEdit,
    onDelete,
    emptyMessage = 'No goals found',
    showCompleted = true,
}: GoalListProps) {
    // Separate active and completed goals
    const activeGoals = goals.filter(g => !g.completed);
    const completedGoals = goals.filter(g => g.completed);

    // Sort active goals by creation date (newest first)
    const sortedActiveGoals = [...activeGoals].sort((a, b) => {
        return b.createdAt.localeCompare(a.createdAt);
    });

    // Sort completed goals by completion date (most recent first)
    const sortedCompletedGoals = [...completedGoals].sort((a, b) => {
        if (!a.completedAt || !b.completedAt) return 0;
        return b.completedAt.localeCompare(a.completedAt);
    });

    if (goals.length === 0) {
        return (
            <div className="text-center py-12 text-foreground/60">
                <p className="text-lg">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Active goals */}
            {sortedActiveGoals.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">
                        Active Goals ({sortedActiveGoals.length})
                    </h3>
                    <div className="space-y-3">
                        {sortedActiveGoals.map(goal => (
                            <GoalItem
                                key={goal.id}
                                goal={goal}
                                incompleteTaskCount={incompleteTaskCounts.get(goal.id) || 0}
                                onToggleComplete={onToggleComplete}
                                onEdit={onEdit}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Completed goals */}
            {showCompleted && sortedCompletedGoals.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground/70 uppercase tracking-wide">
                        Completed Goals ({sortedCompletedGoals.length})
                    </h3>
                    <div className="space-y-3">
                        {sortedCompletedGoals.map(goal => (
                            <GoalItem
                                key={goal.id}
                                goal={goal}
                                incompleteTaskCount={incompleteTaskCounts.get(goal.id) || 0}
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

'use client';

import { useState } from 'react';
import { useGoals } from '@/lib/hooks/useGoals';
import { GoalList } from '@/components/goals/GoalList';
import { GoalForm, type GoalFormData } from '@/components/goals/GoalForm';
import type { Goal } from '@/types';
import Link from 'next/link';
import { canDeleteGoal } from '@/lib/validation/goalValidation';

export default function GoalsPage() {
    const {
        goals,
        createGoal,
        updateGoal,
        deleteGoal,
        toggleGoalCompletion,
        getIncompleteTaskCount,
    } = useGoals();

    const [showForm, setShowForm] = useState(false);
    const [editingGoal, setEditingGoal] = useState<Goal | undefined>(undefined);
    const [error, setError] = useState<string | null>(null);

    // Build incomplete task counts map
    const incompleteTaskCounts = new Map<string, number>();
    goals.forEach(goal => {
        incompleteTaskCounts.set(goal.id, getIncompleteTaskCount(goal.id));
    });

    const handleCreateGoal = (data: GoalFormData) => {
        const result = createGoal(data);
        if (result.success) {
            setShowForm(false);
            setError(null);
        } else {
            setError(result.error || 'Failed to create goal');
        }
    };

    const handleUpdateGoal = (data: GoalFormData) => {
        if (!editingGoal) return;

        const result = updateGoal(editingGoal.id, data);
        if (result.success) {
            setEditingGoal(undefined);
            setError(null);
        } else {
            setError(result.error || 'Failed to update goal');
        }
    };

    const handleEdit = (goal: Goal) => {
        setEditingGoal(goal);
        setShowForm(false);
    };

    const handleDelete = (id: string) => {
        const goal = goals.find(g => g.id === id);
        if (!goal) return;

        const incompleteCount = getIncompleteTaskCount(id);
        const validation = canDeleteGoal(goal, incompleteCount);

        let message = 'Are you sure you want to delete this goal?';
        if (validation.warning) {
            message += `\n\n${validation.warning}`;
        }

        if (confirm(message)) {
            deleteGoal(id);
        }
    };

    const handleCancelForm = () => {
        setShowForm(false);
        setEditingGoal(undefined);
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
                            <h1 className="text-3xl font-bold mb-2">Goals</h1>
                            <p className="text-foreground/70">
                                Track your long-term objectives and link tasks to goals
                            </p>
                        </div>
                        <div className="text-sm text-foreground/60">
                            <div>
                                <span className="font-medium">{goals.filter(g => !g.completed).length}</span> active
                            </div>
                            <div>
                                <span className="font-medium">{goals.filter(g => g.completed).length}</span> completed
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

                {/* Goal form */}
                {(showForm || editingGoal) && (
                    <div className="mb-8 p-6 bg-foreground/5 rounded-lg border-2 border-foreground/10">
                        <h2 className="text-xl font-semibold mb-4">
                            {editingGoal ? 'Edit Goal' : 'Create New Goal'}
                        </h2>
                        <GoalForm
                            goal={editingGoal}
                            onSubmit={editingGoal ? handleUpdateGoal : handleCreateGoal}
                            onCancel={handleCancelForm}
                            submitLabel={editingGoal ? 'Update Goal' : 'Create Goal'}
                        />
                    </div>
                )}

                {/* Add goal button */}
                {!showForm && !editingGoal && (
                    <div className="mb-6">
                        <button
                            onClick={() => setShowForm(true)}
                            className="px-6 py-3 bg-signal text-white rounded-lg font-medium hover:bg-signal-dark transition focus:outline-none focus:ring-2 focus:ring-signal/50"
                        >
                            + Add Goal
                        </button>
                    </div>
                )}

                {/* Goal list */}
                <GoalList
                    goals={goals}
                    incompleteTaskCounts={incompleteTaskCounts}
                    onToggleComplete={toggleGoalCompletion}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    emptyMessage="No goals yet. Create your first goal to start tracking progress!"
                />
            </div>
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import type { Task } from '@/types';
import { getToday } from '@/lib/utils/dateUtils';
import { validateTitle, validateDescription, validateAssignedDate } from '@/lib/validation/taskValidation';
import { useGoals } from '@/lib/hooks/useGoals';

interface TaskFormProps {
    task?: Task;
    onSubmit: (data: TaskFormData) => void;
    onCancel: () => void;
    submitLabel?: string;
}

export interface TaskFormData {
    title: string;
    description: string | null;
    assignedDate: string | null;
    categorization: 'signal' | 'noise';
    completed: boolean;
    linkedGoalId: string | null;
}

export function TaskForm({ task, onSubmit, onCancel, submitLabel = 'Create Task' }: TaskFormProps) {
    const { getActiveGoals } = useGoals();
    const activeGoals = getActiveGoals();

    const [title, setTitle] = useState(task?.title || '');
    const [description, setDescription] = useState(task?.description || '');
    const [assignedDate, setAssignedDate] = useState<string | null>(task?.assignedDate || getToday());
    const [categorization, setCategorization] = useState<'signal' | 'noise'>(
        task?.categorization || 'noise'
    );
    const [linkedGoalId, setLinkedGoalId] = useState<string | null>(task?.linkedGoalId || null);
    const [errors, setErrors] = useState<string[]>([]);

    useEffect(() => {
        if (task) {
            setTitle(task.title);
            setDescription(task.description || '');
            setAssignedDate(task.assignedDate || getToday());
            setCategorization(task.categorization);
            setLinkedGoalId(task.linkedGoalId || null);
        }
    }, [task]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validate
        const validationErrors: string[] = [];

        const titleResult = validateTitle(title);
        if (!titleResult.valid && titleResult.error) {
            validationErrors.push(titleResult.error);
        }

        const descResult = validateDescription(description || null);
        if (!descResult.valid && descResult.error) {
            validationErrors.push(descResult.error);
        }

        const dateResult = validateAssignedDate(assignedDate || null);
        if (!dateResult.valid && dateResult.error) {
            validationErrors.push(dateResult.error);
        }

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        setErrors([]);

        onSubmit({
            title: title.trim(),
            description: description.trim() || null,
            assignedDate: assignedDate || null,
            categorization,
            completed: task?.completed || false,
            linkedGoalId: linkedGoalId || null,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error messages */}
            {errors.length > 0 && (
                <div className="p-3 rounded bg-red-100 border border-red-300 text-red-800" role="alert">
                    <ul className="list-disc list-inside space-y-1">
                        {errors.map((error, idx) => (
                            <li key={idx}>{error}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Title */}
            <div>
                <label htmlFor="task-title" className="block text-sm font-medium mb-1">
                    Title <span className="text-red-500">*</span>
                </label>
                <input
                    id="task-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={200}
                    required
                    className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-3 focus:ring-signal/50"
                    placeholder="Enter task title"
                />
                <p className="mt-1 text-xs text-foreground/60">
                    {title.length}/200 characters
                </p>
            </div>

            {/* Description */}
            <div>
                <label htmlFor="task-description" className="block text-sm font-medium mb-1">
                    Description
                </label>
                <textarea
                    id="task-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={2000}
                    rows={3}
                    className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-3 focus:ring-signal/50"
                    placeholder="Add details (optional)"
                />
                <p className="mt-1 text-xs text-foreground/60">
                    {description.length}/2000 characters
                </p>
            </div>

            {/* Assigned Date */}
            <div>
                <label htmlFor="task-date" className="block text-sm font-medium mb-1">
                    Date
                </label>
                <input
                    id="task-date"
                    type="date"
                    value={assignedDate || ''}
                    onChange={(e) => setAssignedDate(e.target.value || null)}
                    className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-3 focus:ring-signal/50"
                />
            </div>

            {/* Linked Goal */}
            {activeGoals.length > 0 && (
                <div>
                    <label htmlFor="task-goal" className="block text-sm font-medium mb-1">
                        Link to Goal (optional)
                    </label>
                    <select
                        id="task-goal"
                        value={linkedGoalId || ''}
                        onChange={(e) => setLinkedGoalId(e.target.value || null)}
                        className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-3 focus:ring-signal/50 bg-background"
                    >
                        <option value="">No goal</option>
                        {activeGoals.map(goal => (
                            <option key={goal.id} value={goal.id}>
                                {goal.title}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {/* Categorization */}
            <div>
                <label className="block text-sm font-medium mb-2">
                    Categorization <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="radio"
                            name="categorization"
                            value="signal"
                            checked={categorization === 'signal'}
                            onChange={(e) => setCategorization(e.target.value as 'signal')}
                            className="h-4 w-4"
                        />
                        <span className="flex items-center gap-1">
                            <span className="text-signal font-semibold">⚡ Signal</span>
                            <span className="text-xs text-foreground/60">(Critical work)</span>
                        </span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="radio"
                            name="categorization"
                            value="noise"
                            checked={categorization === 'noise'}
                            onChange={(e) => setCategorization(e.target.value as 'noise')}
                            className="h-4 w-4"
                        />
                        <span className="flex items-center gap-1">
                            <span className="text-noise font-semibold">📋 Noise</span>
                            <span className="text-xs text-foreground/60">(Routine work)</span>
                        </span>
                    </label>
                </div>
            </div>

            {/* Form actions */}
            <div className="flex gap-3 pt-2">
                <button
                    type="submit"
                    className="px-4 py-2 bg-signal text-white rounded font-medium hover:bg-signal-dark transition focus:outline-none focus:ring-3 focus:ring-signal/50"
                >
                    {submitLabel}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 bg-foreground/10 rounded font-medium hover:bg-foreground/20 transition focus:outline-none focus:ring-3 focus:ring-foreground/30"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
}

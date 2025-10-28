'use client';

import { useState, FormEvent } from 'react';
import type { Goal } from '@/types';
import { validateTitle, validateDescription } from '@/lib/validation/goalValidation';

export interface GoalFormData {
    title: string;
    description?: string;
}

interface GoalFormProps {
    goal?: Goal;
    onSubmit: (data: GoalFormData) => void;
    onCancel: () => void;
    submitLabel?: string;
}

export function GoalForm({
    goal,
    onSubmit,
    onCancel,
    submitLabel = 'Create Goal',
}: GoalFormProps) {
    const [title, setTitle] = useState(goal?.title || '');
    const [description, setDescription] = useState(goal?.description || '');
    const [errors, setErrors] = useState<string[]>([]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        // Validate
        const validationErrors: string[] = [];
        const titleValidation = validateTitle(title);
        if (!titleValidation.valid && titleValidation.error) {
            validationErrors.push(titleValidation.error);
        }

        const descValidation = validateDescription(description || null);
        if (!descValidation.valid && descValidation.error) {
            validationErrors.push(descValidation.error);
        }

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        // Submit
        onSubmit({
            title,
            description: description || undefined,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error messages */}
            {errors.length > 0 && (
                <div className="p-3 bg-red-100 border border-red-300 rounded text-sm text-red-800" role="alert">
                    <ul className="list-disc list-inside space-y-1">
                        {errors.map((error, index) => (
                            <li key={index}>{error}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Title */}
            <div>
                <label htmlFor="goal-title" className="block text-sm font-medium mb-1">
                    Goal Title <span className="text-red-500">*</span>
                </label>
                <input
                    type="text"
                    id="goal-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Launch MVP by Q2"
                    maxLength={200}
                    required
                    className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-2 focus:ring-signal/50"
                />
                <div className="text-xs text-foreground/60 mt-1">
                    {title.length}/200 characters
                </div>
            </div>

            {/* Description */}
            <div>
                <label htmlFor="goal-description" className="block text-sm font-medium mb-1">
                    Description (optional)
                </label>
                <textarea
                    id="goal-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add details about this goal..."
                    rows={4}
                    maxLength={2000}
                    className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-2 focus:ring-signal/50 resize-y"
                />
                <div className="text-xs text-foreground/60 mt-1">
                    {description.length}/2000 characters
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
                <button
                    type="submit"
                    className="px-6 py-2 bg-signal text-white rounded font-medium hover:bg-signal-dark transition focus:outline-none focus:ring-2 focus:ring-signal/50"
                >
                    {submitLabel}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-6 py-2 bg-foreground/10 rounded font-medium hover:bg-foreground/20 transition"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
}

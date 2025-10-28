'use client';

import { useState, FormEvent } from 'react';
import type { Impediment } from '@/types';
import { validateDescription, validateSeverity } from '@/lib/validation/impedimentValidation';
import { useTasks } from '@/lib/hooks/useTasks';

export interface ImpedimentFormData {
    description: string;
    severity: 'Low' | 'Medium' | 'High';
    linkedTaskIds: string[];
}

interface ImpedimentFormProps {
    impediment?: Impediment;
    onSubmit: (data: ImpedimentFormData) => void;
    onCancel: () => void;
    submitLabel?: string;
}

export function ImpedimentForm({
    impediment,
    onSubmit,
    onCancel,
    submitLabel = 'Create Impediment',
}: ImpedimentFormProps) {
    const { getActiveTasks } = useTasks();
    const activeTasks = getActiveTasks();

    const [description, setDescription] = useState(impediment?.description || '');
    const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High'>(impediment?.severity || 'Medium');
    const [linkedTaskIds, setLinkedTaskIds] = useState<string[]>(impediment?.linkedTaskIds || []);
    const [errors, setErrors] = useState<string[]>([]);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        // Validate
        const validationErrors: string[] = [];

        const descValidation = validateDescription(description);
        if (!descValidation.valid && descValidation.error) {
            validationErrors.push(descValidation.error);
        }

        const severityValidation = validateSeverity(severity);
        if (!severityValidation.valid && severityValidation.error) {
            validationErrors.push(severityValidation.error);
        }

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        // Submit
        onSubmit({
            description,
            severity,
            linkedTaskIds,
        });
    };

    const handleTaskToggle = (taskId: string) => {
        setLinkedTaskIds(prev =>
            prev.includes(taskId)
                ? prev.filter(id => id !== taskId)
                : [...prev, taskId]
        );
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

            {/* Description */}
            <div>
                <label htmlFor="impediment-description" className="block text-sm font-medium mb-1">
                    Description <span className="text-red-500">*</span>
                </label>
                <textarea
                    id="impediment-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the impediment..."
                    rows={3}
                    maxLength={1000}
                    required
                    className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-2 focus:ring-signal/50 resize-y"
                />
                <div className="text-xs text-foreground/60 mt-1">
                    {description.length}/1000 characters
                </div>
            </div>

            {/* Severity */}
            <div>
                <label className="block text-sm font-medium mb-2">
                    Severity <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="radio"
                            name="severity"
                            value="Low"
                            checked={severity === 'Low'}
                            onChange={(e) => setSeverity(e.target.value as 'Low')}
                            className="cursor-pointer"
                        />
                        <span className="px-3 py-1 rounded bg-yellow-100 dark:bg-yellow-950/30 text-yellow-800 dark:text-yellow-200 text-sm font-medium">
                            Low
                        </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="radio"
                            name="severity"
                            value="Medium"
                            checked={severity === 'Medium'}
                            onChange={(e) => setSeverity(e.target.value as 'Medium')}
                            className="cursor-pointer"
                        />
                        <span className="px-3 py-1 rounded bg-orange-100 dark:bg-orange-950/30 text-orange-800 dark:text-orange-200 text-sm font-medium">
                            Medium
                        </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="radio"
                            name="severity"
                            value="High"
                            checked={severity === 'High'}
                            onChange={(e) => setSeverity(e.target.value as 'High')}
                            className="cursor-pointer"
                        />
                        <span className="px-3 py-1 rounded bg-red-100 dark:bg-red-950/30 text-red-800 dark:text-red-200 text-sm font-medium">
                            High
                        </span>
                    </label>
                </div>
            </div>

            {/* Linked Tasks */}
            {activeTasks.length > 0 && (
                <div>
                    <label className="block text-sm font-medium mb-2">
                        Link to Tasks (optional)
                    </label>
                    <div className="space-y-2 max-h-48 overflow-y-auto border border-foreground/20 rounded p-3 bg-foreground/5">
                        {activeTasks.map(task => (
                            <label key={task.id} className="flex items-start gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={linkedTaskIds.includes(task.id)}
                                    onChange={() => handleTaskToggle(task.id)}
                                    className="mt-1"
                                />
                                <span className="text-sm">{task.title}</span>
                            </label>
                        ))}
                    </div>
                    <div className="text-xs text-foreground/60 mt-1">
                        {linkedTaskIds.length} task(s) selected
                    </div>
                </div>
            )}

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

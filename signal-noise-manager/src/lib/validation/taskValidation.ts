import type { Task } from '@/types';

/**
 * Validate task title
 */
export function validateTitle(title: string): { valid: boolean; error?: string } {
    const trimmed = title.trim();

    if (trimmed.length === 0) {
        return { valid: false, error: 'Title is required' };
    }

    if (trimmed.length > 200) {
        return { valid: false, error: 'Title must be 200 characters or less' };
    }

    return { valid: true };
}

/**
 * Validate task description
 */
export function validateDescription(description: string | null): { valid: boolean; error?: string } {
    if (description === null) {
        return { valid: true };
    }

    if (description.length > 2000) {
        return { valid: false, error: 'Description must be 2000 characters or less' };
    }

    return { valid: true };
}

/**
 * Validate assigned date format
 */
export function validateAssignedDate(date: string | null): { valid: boolean; error?: string } {
    if (date === null) {
        return { valid: true };
    }

    // Check ISO date format YYYY-MM-DD
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
        return { valid: false, error: 'Date must be in YYYY-MM-DD format' };
    }

    // Validate it's a real date
    const parsed = new Date(date + 'T00:00:00');
    if (isNaN(parsed.getTime())) {
        return { valid: false, error: 'Invalid date' };
    }

    return { valid: true };
}

/**
 * Validate categorization
 */
export function validateCategorization(categorization: string): { valid: boolean; error?: string } {
    if (categorization !== 'signal' && categorization !== 'noise') {
        return { valid: false, error: 'Categorization must be "signal" or "noise"' };
    }

    return { valid: true };
}

/**
 * Validate entire task object
 */
export function validateTask(task: Partial<Task>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (task.title !== undefined) {
        const titleResult = validateTitle(task.title);
        if (!titleResult.valid && titleResult.error) {
            errors.push(titleResult.error);
        }
    }

    if (task.description !== undefined) {
        const descResult = validateDescription(task.description);
        if (!descResult.valid && descResult.error) {
            errors.push(descResult.error);
        }
    }

    if (task.assignedDate !== undefined) {
        const dateResult = validateAssignedDate(task.assignedDate);
        if (!dateResult.valid && dateResult.error) {
            errors.push(dateResult.error);
        }
    }

    if (task.categorization !== undefined) {
        const catResult = validateCategorization(task.categorization);
        if (!catResult.valid && catResult.error) {
            errors.push(catResult.error);
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Check if task can be completed
 */
export function canCompleteTask(task: Task): { allowed: boolean; reason?: string } {
    // Any task can be completed regardless of status
    return { allowed: true };
}

/**
 * Check if completed task can be marked as signal
 */
export function canMarkCompletedAsSignal(task: Task): { allowed: boolean; reason?: string } {
    if (task.completed) {
        return {
            allowed: false,
            reason: 'Completed tasks cannot be marked as signals',
        };
    }

    return { allowed: true };
}

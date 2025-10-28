import { Goal } from '@/types';

/**
 * Validate goal title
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
 * Validate goal description
 */
export function validateDescription(description: string | null): { valid: boolean; error?: string } {
    if (description === null || description.trim().length === 0) {
        return { valid: true };
    }
    if (description.length > 2000) {
        return { valid: false, error: 'Description must be 2000 characters or less' };
    }
    return { valid: true };
}

/**
 * Validate complete goal object
 */
export function validateGoal(goal: Partial<Goal>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!goal.title) {
        errors.push('Title is required');
    } else {
        const titleValidation = validateTitle(goal.title);
        if (!titleValidation.valid && titleValidation.error) {
            errors.push(titleValidation.error);
        }
    }

    if (goal.description) {
        const descValidation = validateDescription(goal.description);
        if (!descValidation.valid && descValidation.error) {
            errors.push(descValidation.error);
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Check if a goal can be deleted
 */
export function canDeleteGoal(goal: Goal, incompleteTaskCount: number): { valid: boolean; warning?: string } {
    if (incompleteTaskCount > 0) {
        return {
            valid: true,
            warning: `This goal has ${incompleteTaskCount} incomplete task(s). Deleting will unlink them.`,
        };
    }
    return { valid: true };
}

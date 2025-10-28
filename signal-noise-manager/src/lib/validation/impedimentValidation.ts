import { Impediment } from '@/types';

/**
 * Validate impediment description
 */
export function validateDescription(description: string): { valid: boolean; error?: string } {
    const trimmed = description.trim();
    if (trimmed.length === 0) {
        return { valid: false, error: 'Description is required' };
    }
    if (trimmed.length > 1000) {
        return { valid: false, error: 'Description must be 1000 characters or less' };
    }
    return { valid: true };
}

/**
 * Validate impediment severity
 */
export function validateSeverity(severity: string): { valid: boolean; error?: string } {
    if (!['Low', 'Medium', 'High'].includes(severity)) {
        return { valid: false, error: 'Severity must be Low, Medium, or High' };
    }
    return { valid: true };
}

/**
 * Validate resolution notes
 */
export function validateResolutionNotes(notes: string | null): { valid: boolean; error?: string } {
    if (notes === null || notes.trim().length === 0) {
        return { valid: true };
    }
    if (notes.length > 1000) {
        return { valid: false, error: 'Resolution notes must be 1000 characters or less' };
    }
    return { valid: true };
}

/**
 * Validate complete impediment object
 */
export function validateImpediment(impediment: Partial<Impediment>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!impediment.description) {
        errors.push('Description is required');
    } else {
        const descValidation = validateDescription(impediment.description);
        if (!descValidation.valid && descValidation.error) {
            errors.push(descValidation.error);
        }
    }

    if (!impediment.severity) {
        errors.push('Severity is required');
    } else {
        const severityValidation = validateSeverity(impediment.severity);
        if (!severityValidation.valid && severityValidation.error) {
            errors.push(severityValidation.error);
        }
    }

    if (impediment.resolutionNotes) {
        const notesValidation = validateResolutionNotes(impediment.resolutionNotes);
        if (!notesValidation.valid && notesValidation.error) {
            errors.push(notesValidation.error);
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Check if an impediment can be deleted
 */
export function canDeleteImpediment(impediment: Impediment, linkedTaskCount: number): { valid: boolean; warning?: string } {
    if (linkedTaskCount > 0) {
        return {
            valid: true,
            warning: `This impediment is linked to ${linkedTaskCount} task(s). Deleting will remove the link.`,
        };
    }
    return { valid: true };
}

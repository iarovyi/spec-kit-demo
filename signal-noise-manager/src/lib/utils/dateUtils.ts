/**
 * Date utility functions for Signal/Noise Time Management System
 */

/**
 * Format a Date object to ISO date string (YYYY-MM-DD)
 */
export function formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
}

/**
 * Check if a date string matches today's date
 */
export function isToday(dateString: string | null): boolean {
    if (!dateString) return false;
    const today = formatDate(new Date());
    return dateString === today;
}

/**
 * Check if a date string is in the future
 */
export function isFuture(dateString: string | null): boolean {
    if (!dateString) return false;
    const today = formatDate(new Date());
    return dateString > today;
}

/**
 * Check if a date string is in the past
 */
export function isPast(dateString: string | null): boolean {
    if (!dateString) return false;
    const today = formatDate(new Date());
    return dateString < today;
}

/**
 * Get today's date as ISO string (YYYY-MM-DD)
 */
export function getToday(): string {
    return formatDate(new Date());
}

/**
 * Parse ISO date string to Date object
 */
export function parseDate(dateString: string): Date {
    return new Date(dateString + 'T00:00:00');
}

/**
 * Get display-friendly date string
 */
export function formatDisplayDate(dateString: string): string {
    const date = parseDate(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (isToday(dateString)) return 'Today';
    if (formatDate(yesterday) === dateString) return 'Yesterday';
    if (formatDate(tomorrow) === dateString) return 'Tomorrow';

    // Format as "Mon, Jan 15"
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Compare two date strings
 * Returns: negative if a < b, 0 if equal, positive if a > b
 */
export function compareDates(a: string | null, b: string | null): number {
    if (a === null && b === null) return 0;
    if (a === null) return 1;  // null dates go last
    if (b === null) return -1;
    return a.localeCompare(b);
}

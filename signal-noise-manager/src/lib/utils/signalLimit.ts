/**
 * Signal Limit Utility
 * 
 * Key concept: Signal limits are DATE-SPECIFIC, not global.
 * - Each date can have up to 3 signals
 * - Past incomplete signals do NOT block today's signals
 * - Future signals do NOT block today's signals
 * - This enables day-to-day task management without carryover issues
 */

import type { Task } from '@/types';
import { isToday } from './dateUtils';

const DAILY_SIGNAL_LIMIT = 3;

/**
 * Get count of signal tasks for a specific date
 */
export function getSignalCount(tasks: Task[], date: string): number {
    return tasks.filter(
        task => task.categorization === 'signal' && task.assignedDate === date && !task.completed
    ).length;
}

/**
 * Get count of today's signal tasks
 */
export function getTodaySignalCount(tasks: Task[]): number {
    return tasks.filter(
        task => task.categorization === 'signal' && isToday(task.assignedDate) && !task.completed
    ).length;
}

/**
 * Check if a task can be marked as signal for its assigned date
 */
export function canMarkAsSignal(
    tasks: Task[],
    taskId: string,
    assignedDate: string | null
): { allowed: boolean; reason?: string; currentCount: number } {
    if (!assignedDate) {
        return {
            allowed: false,
            reason: 'Cannot mark unscheduled tasks as signals. Please assign a date first.',
            currentCount: 0,
        };
    }

    // Count current signals for the date (excluding this task if it already exists)
    const currentSignals = tasks.filter(
        task =>
            task.categorization === 'signal' &&
            task.assignedDate === assignedDate &&
            task.id !== taskId &&
            !task.completed
    );

    const currentCount = currentSignals.length;

    if (currentCount >= DAILY_SIGNAL_LIMIT) {
        return {
            allowed: false,
            reason: `Daily signal limit reached (${DAILY_SIGNAL_LIMIT}/${DAILY_SIGNAL_LIMIT}). Change another signal to noise first.`,
            currentCount,
        };
    }

    return {
        allowed: true,
        currentCount,
    };
}

/**
 * Check if today's signal limit has been reached
 */
export function isTodaySignalLimitReached(tasks: Task[]): boolean {
    return getTodaySignalCount(tasks) >= DAILY_SIGNAL_LIMIT;
}

/**
 * Get remaining signal slots for a date
 */
export function getRemainingSignalSlots(tasks: Task[], date: string): number {
    const count = getSignalCount(tasks, date);
    return Math.max(0, DAILY_SIGNAL_LIMIT - count);
}

/**
 * Check if a signal task is from the past and incomplete
 * Used for visual differentiation (T060)
 */
export function isPastIncompleteSignal(task: Task): boolean {
    if (task.categorization !== 'signal' || task.completed) {
        return false;
    }

    if (!task.assignedDate) {
        return false;
    }

    const today = new Date().toISOString().split('T')[0];
    return task.assignedDate < today;
}

/**
 * Get all signal tasks for today
 */
export function getTodaySignals(tasks: Task[]): Task[] {
    return tasks.filter(
        task => task.categorization === 'signal' && isToday(task.assignedDate)
    );
}

/**
 * Validate signal limit before creating/updating a task
 */
export function validateSignalLimit(
    tasks: Task[],
    taskId: string,
    categorization: 'signal' | 'noise',
    assignedDate: string | null
): { valid: boolean; error?: { message: string; currentCount: number } } {
    if (categorization !== 'signal') {
        return { valid: true };
    }

    const result = canMarkAsSignal(tasks, taskId, assignedDate);

    if (!result.allowed) {
        return {
            valid: false,
            error: {
                message: result.reason || 'Cannot mark as signal',
                currentCount: result.currentCount,
            },
        };
    }

    return { valid: true };
}

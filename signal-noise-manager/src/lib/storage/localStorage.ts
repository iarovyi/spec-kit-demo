import { StorageSchema } from '../models/schemas';
import type { StorageSchema as StorageSchemaType, Task, Goal, Impediment, Interruption } from '@/types';

const STORAGE_KEY = 'signal-noise-manager';
const CURRENT_VERSION = 1;

export class StorageService {
    /**
     * Initialize storage with empty data if not exists
     */
    static initialize(): void {
        if (typeof window === 'undefined') return; // Skip during SSR

        const existing = localStorage.getItem(STORAGE_KEY);
        if (!existing) {
            const initialData: StorageSchemaType = {
                version: CURRENT_VERSION,
                tasks: [],
                goals: [],
                impediments: [],
                lastModified: new Date().toISOString(),
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
        }
    }

    /**
     * Load all data from localStorage
     */
    static load(): StorageSchemaType | null {
        if (typeof window === 'undefined') return null; // Skip during SSR

        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;

            const data = JSON.parse(raw);
            const validated = StorageSchema.parse(data);

            // Handle version migrations if needed
            if (validated.version < CURRENT_VERSION) {
                return this.migrate(validated);
            }

            return validated;
        } catch (error) {
            console.error('Failed to load from localStorage:', error);
            return null;
        }
    }

    /**
     * Save all data to localStorage
     */
    static save(data: Omit<StorageSchemaType, 'version' | 'lastModified'>): void {
        if (typeof window === 'undefined') return; // Skip during SSR

        try {
            const storageData: StorageSchemaType = {
                ...data,
                version: CURRENT_VERSION,
                lastModified: new Date().toISOString(),
            };

            // Validate before saving
            StorageSchema.parse(storageData);

            localStorage.setItem(STORAGE_KEY, JSON.stringify(storageData));
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
            throw new Error('Storage operation failed');
        }
    }

    /**
     * Get all tasks
     */
    static getTasks(): Task[] {
        const data = this.load();
        return data?.tasks || [];
    }

    /**
     * Save tasks
     */
    static saveTasks(tasks: Task[]): void {
        const data = this.load();
        if (!data) {
            this.save({ tasks, goals: [], impediments: [] });
        } else {
            this.save({ ...data, tasks });
        }
    }

    /**
     * Get all goals
     */
    static getGoals(): Goal[] {
        const data = this.load();
        return data?.goals || [];
    }

    /**
     * Save goals
     */
    static saveGoals(goals: Goal[]): void {
        const data = this.load();
        if (!data) {
            this.save({ tasks: [], goals, impediments: [] });
        } else {
            this.save({ ...data, goals });
        }
    }

    /**
     * Get all impediments
     */
    static getImpediments(): Impediment[] {
        const data = this.load();
        return data?.impediments || [];
    }

    /**
     * Save impediments
     */
    static saveImpediments(impediments: Impediment[]): void {
        const data = this.load();
        if (!data) {
            this.save({ tasks: [], goals: [], impediments });
        } else {
            this.save({ ...data, impediments });
        }
    }

    /**
     * Clear all data (for testing or reset)
     */
    static clear(): void {
        if (typeof window === 'undefined') return;
        localStorage.removeItem(STORAGE_KEY);
    }

    /**
     * Export all data as JSON string
     */
    static exportData(): string {
        const data = this.load();
        return JSON.stringify(data, null, 2);
    }

    /**
     * Import data from JSON string
     */
    static importData(jsonString: string): void {
        try {
            const data = JSON.parse(jsonString);
            const validated = StorageSchema.parse(data);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(validated));
        } catch (error) {
            console.error('Failed to import data:', error);
            throw new Error('Invalid import data format');
        }
    }

    /**
     * Handle version migrations
     */
    private static migrate(data: StorageSchemaType): StorageSchemaType {
        // Future migrations will go here
        // For now, just update version
        return {
            ...data,
            version: CURRENT_VERSION,
        };
    }
}

// Interruption storage functions (separate key for interruptions)
const INTERRUPTIONS_KEY = 'signalNoise:interruptions';

/**
 * Load all interruptions from localStorage
 * @returns Array of interruptions or empty array if none exist or on error
 */
export function loadInterruptions(): Interruption[] {
    if (typeof window === 'undefined') return []; // Skip during SSR

    try {
        const stored = localStorage.getItem(INTERRUPTIONS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (error) {
        console.error('Failed to load interruptions:', error);
        return [];
    }
}

/**
 * Save interruptions array to localStorage
 * @param interruptions - Array of interruption records to save
 * @throws Error if localStorage quota exceeded or unavailable
 */
export function saveInterruptions(interruptions: Interruption[]): void {
    if (typeof window === 'undefined') return; // Skip during SSR

    try {
        localStorage.setItem(INTERRUPTIONS_KEY, JSON.stringify(interruptions));
    } catch (error) {
        console.error('Failed to save interruptions:', error);
        throw new Error('Storage quota exceeded or unavailable');
    }
}

/**
 * Clear all interruption data from localStorage
 */
export function clearInterruptions(): void {
    if (typeof window === 'undefined') return; // Skip during SSR
    localStorage.removeItem(INTERRUPTIONS_KEY);
}

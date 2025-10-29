// Core type definitions for Signal/Noise Time Management System

export interface Task {
    id: string;                    // UUID v4
    title: string;                 // Required, 1-200 characters
    description: string | null;    // Optional, max 2000 characters
    assignedDate: string | null;   // ISO date string (YYYY-MM-DD) or null for unscheduled
    categorization: 'signal' | 'noise'; // Required, defaults to 'noise'
    completed: boolean;            // Required, defaults to false
    completedAt: string | null;    // ISO timestamp or null
    createdAt: string;             // ISO timestamp, set on creation
    updatedAt: string;             // ISO timestamp, updated on modification
    linkedGoalId: string | null;   // Foreign key to Goal.id or null
    linkedImpedimentIds: string[]; // Array of foreign keys to Impediment.id
}

export interface Goal {
    id: string;                    // UUID v4
    title: string;                 // Required, 1-200 characters
    description: string | null;    // Optional, max 2000 characters
    completed: boolean;            // Required, defaults to false
    completedAt: string | null;    // ISO timestamp or null
    createdAt: string;             // ISO timestamp, set on creation
    updatedAt: string;             // ISO timestamp, updated on modification
}

export interface Impediment {
    id: string;                    // UUID v4
    description: string;           // Required, 1-1000 characters
    severity: 'Low' | 'Medium' | 'High'; // Required
    createdAt: string;             // ISO timestamp, set on creation
    updatedAt: string;             // ISO timestamp, updated on modification
    linkedTaskIds: string[];       // Array of foreign keys to Task.id
    resolved: boolean;             // Required, defaults to false
    resolutionNotes: string | null; // Optional, max 1000 characters
    resolvedAt: string | null;     // ISO timestamp or null
}

// LocalStorage schema with versioning
export interface StorageSchema {
    version: number;               // Schema version for migrations
    tasks: Task[];
    goals: Goal[];
    impediments: Impediment[];
    lastModified: string;          // ISO timestamp
}

// Error types for business rule violations
export type ValidationError = {
    type: 'ValidationError';
    field: string;
    message: string;
};

export type SignalLimitError = {
    type: 'SignalLimitError';
    message: string;
    currentCount: number;
    limit: number;
};

export type StorageError = {
    type: 'StorageError';
    message: string;
    cause?: unknown;
};

export type BusinessRuleError = {
    type: 'BusinessRuleError';
    message: string;
};

export type AppError = ValidationError | SignalLimitError | StorageError | BusinessRuleError;

// Interruption tracking types
export enum InterruptionSource {
    PHONE_CALL = 'phone_call',
    EMAIL = 'email',
    MEETING = 'meeting',
    COLLEAGUE = 'colleague',
    NOTIFICATION = 'notification',
    PERSONAL = 'personal',
    OTHER = 'other',
}

export const INTERRUPTION_SOURCE_LABELS: Record<InterruptionSource, string> = {
    [InterruptionSource.PHONE_CALL]: 'Phone Call',
    [InterruptionSource.EMAIL]: 'Email',
    [InterruptionSource.MEETING]: 'Meeting',
    [InterruptionSource.COLLEAGUE]: 'Colleague',
    [InterruptionSource.NOTIFICATION]: 'Notification',
    [InterruptionSource.PERSONAL]: 'Personal',
    [InterruptionSource.OTHER]: 'Other',
};

export interface Interruption {
    id: string;                    // UUID v4
    timestamp: string;             // ISO 8601 UTC string - when the interruption occurred
    source: InterruptionSource;    // Category of interruption
    notes: string;                 // Optional context, max 1000 characters
    createdAt: string;             // ISO 8601 UTC string - when record was created
    updatedAt: string;             // ISO 8601 UTC string - when record was last modified
}

export interface DailyData {
    date: string;                  // YYYY-MM-DD format
    count: number;                 // Number of interruptions on this date
}

export interface SourceAnalysis {
    source: InterruptionSource;    // Interruption source category
    count: number;                 // Total interruptions from this source
    percentage?: number;           // Percentage of total interruptions
}

import { z } from 'zod';

// Task validation schema
export const TaskSchema = z.object({
    id: z.string().uuid(),
    title: z.string().trim().min(1).max(200),
    description: z.string().max(2000).nullable(),
    assignedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(), // ISO date YYYY-MM-DD
    categorization: z.enum(['signal', 'noise']),
    completed: z.boolean(),
    completedAt: z.string().datetime().nullable(),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
    linkedGoalId: z.string().uuid().nullable(),
    linkedImpedimentIds: z.array(z.string().uuid()),
});

// Goal validation schema
export const GoalSchema = z.object({
    id: z.string().uuid(),
    title: z.string().trim().min(1).max(200),
    description: z.string().max(2000).nullable(),
    completed: z.boolean(),
    completedAt: z.string().datetime().nullable(),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
});

// Impediment validation schema
export const ImpedimentSchema = z.object({
    id: z.string().uuid(),
    description: z.string().trim().min(1).max(1000),
    severity: z.enum(['Low', 'Medium', 'High']),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
    linkedTaskIds: z.array(z.string().uuid()),
    resolved: z.boolean(),
    resolutionNotes: z.string().max(1000).nullable(),
    resolvedAt: z.string().datetime().nullable(),
});

// Storage schema with versioning
export const StorageSchema = z.object({
    version: z.number().int().positive(),
    tasks: z.array(TaskSchema),
    goals: z.array(GoalSchema),
    impediments: z.array(ImpedimentSchema),
    lastModified: z.string().datetime(),
});

// Type inference from schemas
export type Task = z.infer<typeof TaskSchema>;
export type Goal = z.infer<typeof GoalSchema>;
export type Impediment = z.infer<typeof ImpedimentSchema>;
export type StorageData = z.infer<typeof StorageSchema>;

// Interruption validation schemas
export const InterruptionSourceSchema = z.enum([
    'phone_call',
    'email',
    'meeting',
    'colleague',
    'notification',
    'personal',
    'other',
]);

export const InterruptionSchema = z.object({
    id: z.string().uuid(),
    timestamp: z.string().datetime().refine(
        (date) => new Date(date) <= new Date(),
        { message: 'Timestamp cannot be in the future' }
    ),
    source: InterruptionSourceSchema,
    notes: z.string().max(1000).default(''),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
}).refine(
    (data) => new Date(data.updatedAt) >= new Date(data.createdAt),
    { message: 'updatedAt must be >= createdAt' }
);

export const CreateInterruptionInputSchema = z.object({
    source: InterruptionSourceSchema,
    notes: z.string().max(1000).default(''),
    timestamp: z.string().datetime().optional(),
});

export const UpdateInterruptionInputSchema = z.object({
    source: InterruptionSourceSchema.optional(),
    notes: z.string().max(1000).optional(),
    timestamp: z.string().datetime().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: 'At least one field must be provided' }
);

export type InterruptionSourceType = z.infer<typeof InterruptionSourceSchema>;
export type Interruption = z.infer<typeof InterruptionSchema>;
export type CreateInterruptionInput = z.infer<typeof CreateInterruptionInputSchema>;
export type UpdateInterruptionInput = z.infer<typeof UpdateInterruptionInputSchema>;

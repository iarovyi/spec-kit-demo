'use client';

import { useAppContext } from '@/contexts/AppContext';
import type { Task } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { validateSignalLimit } from '@/lib/utils/signalLimit';
import { getToday } from '@/lib/utils/dateUtils';

export function useTasks() {
    const { tasks, setTasks } = useAppContext();

    /**
     * Create a new task
     */
    const createTask = (
        data: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt' | 'linkedImpedimentIds'>
    ): { success: boolean; error?: string; task?: Task } => {
        console.log('Creating task with data:', data);
        console.log('Current tasks:', tasks);

        // Validate signal limit if categorizing as signal
        const validation = validateSignalLimit(
            tasks,
            '', // Empty ID for new task
            data.categorization,
            data.assignedDate
        );

        console.log('Signal limit validation result:', validation);

        if (!validation.valid && validation.error) {
            return {
                success: false,
                error: validation.error.message,
            };
        }

        const now = new Date().toISOString();
        const newTask: Task = {
            ...data,
            id: uuidv4(),
            createdAt: now,
            updatedAt: now,
            completedAt: null,
            linkedImpedimentIds: [],
        };

        console.log('New task created:', newTask);
        setTasks([...tasks, newTask]);
        return { success: true, task: newTask };
    };

    /**
     * Update an existing task
     */
    const updateTask = (
        id: string,
        updates: Partial<Omit<Task, 'id' | 'createdAt'>>
    ): { success: boolean; error?: string; task?: Task } => {
        const existingTask = tasks.find(t => t.id === id);
        if (!existingTask) {
            return { success: false, error: 'Task not found' };
        }

        // If changing categorization to signal, validate limit
        if (updates.categorization === 'signal') {
            const validation = validateSignalLimit(
                tasks,
                id,
                'signal',
                updates.assignedDate ?? existingTask.assignedDate
            );

            if (!validation.valid && validation.error) {
                return {
                    success: false,
                    error: validation.error.message,
                };
            }
        }

        const updatedTask: Task = {
            ...existingTask,
            ...updates,
            updatedAt: new Date().toISOString(),
        };

        setTasks(tasks.map(t => (t.id === id ? updatedTask : t)));
        return { success: true, task: updatedTask };
    };

    /**
     * Delete a task
     */
    const deleteTask = (id: string): boolean => {
        const filtered = tasks.filter(t => t.id !== id);
        if (filtered.length === tasks.length) {
            return false; // Task not found
        }
        setTasks(filtered);
        return true;
    };

    /**
     * Toggle task completion
     */
    const toggleTaskCompletion = (id: string): boolean => {
        const task = tasks.find(t => t.id === id);
        if (!task) return false;

        const now = new Date().toISOString();
        const updatedTask: Task = {
            ...task,
            completed: !task.completed,
            completedAt: !task.completed ? now : null,
            updatedAt: now,
        };

        setTasks(tasks.map(t => (t.id === id ? updatedTask : t)));
        return true;
    };

    /**
     * Get task by ID
     */
    const getTask = (id: string): Task | undefined => {
        return tasks.find(t => t.id === id);
    };

    /**
     * Get tasks for today
     */
    const getTodayTasks = (): Task[] => {
        const today = getToday();
        return tasks.filter(t => t.assignedDate === today);
    };

    /**
     * Get signal tasks for today
     */
    const getTodaySignals = (): Task[] => {
        const today = getToday();
        return tasks.filter(
            t => t.assignedDate === today && t.categorization === 'signal'
        );
    };

    /**
     * Get tasks by date
     */
    const getTasksByDate = (date: string | null): Task[] => {
        if (date === null) {
            return tasks.filter(t => t.assignedDate === null);
        }
        return tasks.filter(t => t.assignedDate === date);
    };

    /**
     * Get tasks by category
     */
    const getTasksByCategory = (category: 'signal' | 'noise'): Task[] => {
        return tasks.filter(t => t.categorization === category);
    };

    /**
     * Get unscheduled tasks
     */
    const getUnscheduledTasks = (): Task[] => {
        return tasks.filter(t => t.assignedDate === null);
    };

    /**
     * Get completed tasks
     */
    const getCompletedTasks = (): Task[] => {
        return tasks.filter(t => t.completed);
    };

    /**
     * Get active (incomplete) tasks
     */
    const getActiveTasks = (): Task[] => {
        return tasks.filter(t => !t.completed);
    };

    return {
        tasks,
        createTask,
        updateTask,
        deleteTask,
        toggleTaskCompletion,
        getTask,
        getTodayTasks,
        getTodaySignals,
        getTasksByDate,
        getTasksByCategory,
        getUnscheduledTasks,
        getCompletedTasks,
        getActiveTasks,
    };
}

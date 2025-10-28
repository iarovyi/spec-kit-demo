import { useAppContext } from '@/contexts/AppContext';
import { Goal } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export interface GoalFormData {
    title: string;
    description?: string;
}

export function useGoals() {
    const { goals, setGoals, tasks, setTasks } = useAppContext();

    /**
     * Create a new goal
     */
    const createGoal = (
        data: GoalFormData
    ): { success: boolean; error?: string; goal?: Goal } => {
        const now = new Date().toISOString();

        const newGoal: Goal = {
            id: uuidv4(),
            title: data.title.trim(),
            description: data.description?.trim() || null,
            completed: false,
            completedAt: null,
            createdAt: now,
            updatedAt: now,
        };

        setGoals([...goals, newGoal]);
        return { success: true, goal: newGoal };
    };

    /**
     * Update an existing goal
     */
    const updateGoal = (
        id: string,
        updates: Partial<Omit<Goal, 'id' | 'createdAt'>>
    ): { success: boolean; error?: string; goal?: Goal } => {
        const existingGoal = goals.find(g => g.id === id);
        if (!existingGoal) {
            return { success: false, error: 'Goal not found' };
        }

        const updatedGoal: Goal = {
            ...existingGoal,
            ...updates,
            updatedAt: new Date().toISOString(),
        };

        setGoals(goals.map(g => (g.id === id ? updatedGoal : g)));
        return { success: true, goal: updatedGoal };
    };

    /**
     * Delete a goal
     */
    const deleteGoal = (id: string): boolean => {
        const filtered = goals.filter(g => g.id !== id);
        if (filtered.length === goals.length) {
            return false; // Goal not found
        }

        // Cascade: unlink goal from all tasks
        const updatedTasks = tasks.map(task => {
            if (task.linkedGoalId === id) {
                return { ...task, linkedGoalId: null, updatedAt: new Date().toISOString() };
            }
            return task;
        });

        setGoals(filtered);
        setTasks(updatedTasks);
        return true;
    };

    /**
     * Toggle goal completion
     */
    const toggleGoalCompletion = (id: string): boolean => {
        const goal = goals.find(g => g.id === id);
        if (!goal) return false;

        const now = new Date().toISOString();
        const updatedGoal: Goal = {
            ...goal,
            completed: !goal.completed,
            completedAt: !goal.completed ? now : null,
            updatedAt: now,
        };

        setGoals(goals.map(g => (g.id === id ? updatedGoal : g)));
        return true;
    };

    /**
     * Get goal by ID
     */
    const getGoal = (id: string): Goal | undefined => {
        return goals.find(g => g.id === id);
    };

    /**
     * Get active goals (not completed)
     */
    const getActiveGoals = (): Goal[] => {
        return goals.filter(g => !g.completed);
    };

    /**
     * Get completed goals
     */
    const getCompletedGoals = (): Goal[] => {
        return goals.filter(g => g.completed);
    };

    /**
     * Get tasks linked to a specific goal
     */
    const getTasksForGoal = (goalId: string) => {
        return tasks.filter(t => t.linkedGoalId === goalId);
    };

    /**
     * Get incomplete task count for a goal
     */
    const getIncompleteTaskCount = (goalId: string): number => {
        return tasks.filter(t => t.linkedGoalId === goalId && !t.completed).length;
    };

    return {
        goals,
        createGoal,
        updateGoal,
        deleteGoal,
        toggleGoalCompletion,
        getGoal,
        getActiveGoals,
        getCompletedGoals,
        getTasksForGoal,
        getIncompleteTaskCount,
    };
}

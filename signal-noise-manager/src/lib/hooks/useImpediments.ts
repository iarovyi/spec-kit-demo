import { useAppContext } from '@/contexts/AppContext';
import { Impediment } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export interface ImpedimentFormData {
    description: string;
    severity: 'Low' | 'Medium' | 'High';
    linkedTaskIds: string[];
}

export function useImpediments() {
    const { impediments, setImpediments, tasks, setTasks } = useAppContext();

    /**
     * Create a new impediment
     */
    const createImpediment = (
        data: ImpedimentFormData
    ): { success: boolean; error?: string; impediment?: Impediment } => {
        const now = new Date().toISOString();

        const newImpediment: Impediment = {
            id: uuidv4(),
            description: data.description.trim(),
            severity: data.severity,
            resolved: false,
            resolvedAt: null,
            resolutionNotes: null,
            linkedTaskIds: data.linkedTaskIds,
            createdAt: now,
            updatedAt: now,
        };

        setImpediments([...impediments, newImpediment]);
        return { success: true, impediment: newImpediment };
    };

    /**
     * Update an existing impediment
     */
    const updateImpediment = (
        id: string,
        updates: Partial<Omit<Impediment, 'id' | 'createdAt'>>
    ): { success: boolean; error?: string; impediment?: Impediment } => {
        const existingImpediment = impediments.find(i => i.id === id);
        if (!existingImpediment) {
            return { success: false, error: 'Impediment not found' };
        }

        const updatedImpediment: Impediment = {
            ...existingImpediment,
            ...updates,
            updatedAt: new Date().toISOString(),
        };

        setImpediments(impediments.map(i => (i.id === id ? updatedImpediment : i)));
        return { success: true, impediment: updatedImpediment };
    };

    /**
     * Delete an impediment
     */
    const deleteImpediment = (id: string): boolean => {
        const filtered = impediments.filter(i => i.id !== id);
        if (filtered.length === impediments.length) {
            return false; // Impediment not found
        }

        // Cascade: remove impediment from all task.linkedImpedimentIds arrays
        const updatedTasks = tasks.map(task => {
            if (task.linkedImpedimentIds.includes(id)) {
                return {
                    ...task,
                    linkedImpedimentIds: task.linkedImpedimentIds.filter(impId => impId !== id),
                    updatedAt: new Date().toISOString(),
                };
            }
            return task;
        });

        setImpediments(filtered);
        setTasks(updatedTasks);
        return true;
    };

    /**
     * Resolve an impediment with notes
     */
    const resolveImpediment = (id: string, resolutionNotes?: string): boolean => {
        const impediment = impediments.find(i => i.id === id);
        if (!impediment) return false;

        const now = new Date().toISOString();
        const updatedImpediment: Impediment = {
            ...impediment,
            resolved: true,
            resolvedAt: now,
            resolutionNotes: resolutionNotes?.trim() || null,
            updatedAt: now,
        };

        setImpediments(impediments.map(i => (i.id === id ? updatedImpediment : i)));
        return true;
    };

    /**
     * Reopen a resolved impediment
     */
    const reopenImpediment = (id: string): boolean => {
        const impediment = impediments.find(i => i.id === id);
        if (!impediment) return false;

        const updatedImpediment: Impediment = {
            ...impediment,
            resolved: false,
            resolvedAt: null,
            resolutionNotes: null,
            updatedAt: new Date().toISOString(),
        };

        setImpediments(impediments.map(i => (i.id === id ? updatedImpediment : i)));
        return true;
    };

    /**
     * Get impediment by ID
     */
    const getImpediment = (id: string): Impediment | undefined => {
        return impediments.find(i => i.id === id);
    };

    /**
     * Get active impediments (not resolved)
     */
    const getActiveImpediments = (): Impediment[] => {
        return impediments.filter(i => !i.resolved);
    };

    /**
     * Get resolved impediments
     */
    const getResolvedImpediments = (): Impediment[] => {
        return impediments.filter(i => i.resolved);
    };

    /**
     * Get impediments for a specific task
     */
    const getImpedimentsForTask = (taskId: string): Impediment[] => {
        return impediments.filter(i => i.linkedTaskIds.includes(taskId));
    };

    /**
     * Get impediments sorted by severity (High > Medium > Low)
     */
    const getImpedimentsBySeverity = (): Impediment[] => {
        const severityOrder = { High: 0, Medium: 1, Low: 2 };
        return [...impediments].sort((a, b) => {
            return severityOrder[a.severity] - severityOrder[b.severity];
        });
    };

    return {
        impediments,
        createImpediment,
        updateImpediment,
        deleteImpediment,
        resolveImpediment,
        reopenImpediment,
        getImpediment,
        getActiveImpediments,
        getResolvedImpediments,
        getImpedimentsForTask,
        getImpedimentsBySeverity,
    };
}

'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StorageService } from '@/lib/storage/localStorage';
import type { Task, Goal, Impediment } from '@/types';

interface AppContextType {
    tasks: Task[];
    goals: Goal[];
    impediments: Impediment[];
    setTasks: (tasks: Task[]) => void;
    setGoals: (goals: Goal[]) => void;
    setImpediments: (impediments: Impediment[]) => void;
    isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
    const [tasks, setTasksState] = useState<Task[]>([]);
    const [goals, setGoalsState] = useState<Goal[]>([]);
    const [impediments, setImpedimentsState] = useState<Impediment[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Initialize and load data from localStorage on mount
    useEffect(() => {
        StorageService.initialize();
        const data = StorageService.load();

        if (data) {
            setTasksState(data.tasks);
            setGoalsState(data.goals);
            setImpedimentsState(data.impediments);
        }

        setIsLoading(false);
    }, []);

    // Wrapper to sync tasks with localStorage
    const setTasks = (newTasks: Task[]) => {
        setTasksState(newTasks);
        StorageService.saveTasks(newTasks);
    };

    // Wrapper to sync goals with localStorage
    const setGoals = (newGoals: Goal[]) => {
        setGoalsState(newGoals);
        StorageService.saveGoals(newGoals);
    };

    // Wrapper to sync impediments with localStorage
    const setImpediments = (newImpediments: Impediment[]) => {
        setImpedimentsState(newImpediments);
        StorageService.saveImpediments(newImpediments);
    };

    return (
        <AppContext.Provider
            value={{
                tasks,
                goals,
                impediments,
                setTasks,
                setGoals,
                setImpediments,
                isLoading,
            }}
        >
            {children}
        </AppContext.Provider>
    );
}

export function useAppContext() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
}

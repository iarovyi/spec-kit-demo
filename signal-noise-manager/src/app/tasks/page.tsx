'use client';

import { useState, useMemo } from 'react';
import { useTasks } from '@/lib/hooks/useTasks';
import { TaskList } from '@/components/tasks/TaskList';
import { TaskFilters, FilterOptions } from '@/components/tasks/TaskFilters';
import { isPast, isFuture, isToday } from '@/lib/utils/dateUtils';
import { Task } from '@/types';
import Link from 'next/link';

export default function AllTasksPage() {
    const { tasks, toggleTaskCompletion, deleteTask } = useTasks();
    const [filters, setFilters] = useState<FilterOptions>({
        category: 'all',
        date: 'all',
        completion: 'all',
    });

    const filteredTasks = useMemo(() => {
        let filtered = [...tasks];

        // Category filter
        if (filters.category !== 'all') {
            filtered = filtered.filter((task) => task.categorization === filters.category);
        }

        // Date filter
        if (filters.date !== 'all') {
            if (filters.date === 'unscheduled') {
                filtered = filtered.filter((task) => !task.assignedDate);
            } else if (filters.date === 'today') {
                filtered = filtered.filter((task) => task.assignedDate && isToday(task.assignedDate));
            } else if (filters.date === 'past') {
                filtered = filtered.filter((task) => task.assignedDate && isPast(task.assignedDate));
            } else if (filters.date === 'future') {
                filtered = filtered.filter((task) => task.assignedDate && isFuture(task.assignedDate));
            }
        }

        // Completion filter
        if (filters.completion !== 'all') {
            if (filters.completion === 'active') {
                filtered = filtered.filter((task) => !task.completed);
            } else if (filters.completion === 'completed') {
                filtered = filtered.filter((task) => task.completed);
            }
        }

        return filtered;
    }, [tasks, filters]);

    const taskCount = {
        total: tasks.length,
        filtered: filteredTasks.length,
        signals: tasks.filter((t) => t.categorization === 'signal').length,
        noise: tasks.filter((t) => t.categorization === 'noise').length,
        active: tasks.filter((t) => !t.completed).length,
        completed: tasks.filter((t) => t.completed).length,
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        href="/"
                        className="inline-flex items-center text-sm text-foreground/60 hover:text-foreground mb-4"
                    >
                        ← Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold mb-2">All Tasks</h1>
                    <div className="flex flex-wrap gap-4 text-sm text-foreground/70">
                        <div>
                            <span className="font-medium">{taskCount.total}</span> total
                        </div>
                        <div>
                            <span className="font-medium text-signal">{taskCount.signals}</span> signals
                        </div>
                        <div>
                            <span className="font-medium text-noise">{taskCount.noise}</span> noise
                        </div>
                        <div className="ml-auto">
                            <span className="font-medium">{taskCount.active}</span> active
                        </div>
                        <div>
                            <span className="font-medium">{taskCount.completed}</span> completed
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-6">
                    <TaskFilters onFilterChange={setFilters} initialFilters={filters} />
                </div>

                {/* Results count */}
                <div className="mb-4 text-sm text-foreground/60">
                    Showing <span className="font-medium text-foreground">{filteredTasks.length}</span>{' '}
                    {filteredTasks.length === 1 ? 'task' : 'tasks'}
                    {filteredTasks.length !== taskCount.total && (
                        <span> (filtered from {taskCount.total})</span>
                    )}
                </div>

                {/* Task list */}
                {filteredTasks.length > 0 ? (
                    <TaskList
                        tasks={filteredTasks}
                        onToggleComplete={toggleTaskCompletion}
                        onEdit={(task) => {
                            // Navigate to home with edit query param
                            window.location.href = `/?edit=${task.id}`;
                        }}
                        onDelete={deleteTask}
                    />
                ) : (
                    <div className="text-center py-12 bg-foreground/5 rounded-lg border border-foreground/10">
                        <p className="text-foreground/60">No tasks match the current filters.</p>
                        <button
                            onClick={() =>
                                setFilters({ category: 'all', date: 'all', completion: 'all' })
                            }
                            className="mt-4 text-signal hover:text-signal-dark underline"
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

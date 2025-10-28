'use client';

import { useState } from 'react';

export interface FilterOptions {
    category: 'all' | 'signal' | 'noise';
    date: 'all' | 'today' | 'past' | 'future' | 'unscheduled';
    completion: 'all' | 'active' | 'completed';
}

interface TaskFiltersProps {
    onFilterChange: (filters: FilterOptions) => void;
    initialFilters?: FilterOptions;
}

export function TaskFilters({ onFilterChange, initialFilters }: TaskFiltersProps) {
    const [filters, setFilters] = useState<FilterOptions>(
        initialFilters || {
            category: 'all',
            date: 'all',
            completion: 'all',
        }
    );

    const handleFilterChange = (key: keyof FilterOptions, value: string) => {
        const newFilters = { ...filters, [key]: value as any };
        setFilters(newFilters);
        onFilterChange(newFilters);
    };

    return (
        <div className="bg-foreground/5 rounded-lg p-4 border border-foreground/10">
            <h3 className="text-sm font-semibold mb-3 text-foreground/70 uppercase tracking-wide">
                Filters
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Category filter */}
                <div>
                    <label htmlFor="filter-category" className="block text-sm font-medium mb-2">
                        Category
                    </label>
                    <select
                        id="filter-category"
                        value={filters.category}
                        onChange={(e) => handleFilterChange('category', e.target.value)}
                        className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-2 focus:ring-signal/50 bg-background"
                    >
                        <option value="all">All Tasks</option>
                        <option value="signal">⚡ Signals Only</option>
                        <option value="noise">📋 Noise Only</option>
                    </select>
                </div>

                {/* Date filter */}
                <div>
                    <label htmlFor="filter-date" className="block text-sm font-medium mb-2">
                        Date
                    </label>
                    <select
                        id="filter-date"
                        value={filters.date}
                        onChange={(e) => handleFilterChange('date', e.target.value)}
                        className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-2 focus:ring-signal/50 bg-background"
                    >
                        <option value="all">All Dates</option>
                        <option value="today">Today</option>
                        <option value="past">Past</option>
                        <option value="future">Future</option>
                        <option value="unscheduled">Unscheduled</option>
                    </select>
                </div>

                {/* Completion filter */}
                <div>
                    <label htmlFor="filter-completion" className="block text-sm font-medium mb-2">
                        Status
                    </label>
                    <select
                        id="filter-completion"
                        value={filters.completion}
                        onChange={(e) => handleFilterChange('completion', e.target.value)}
                        className="w-full px-3 py-2 border border-foreground/20 rounded focus:outline-none focus:ring-2 focus:ring-signal/50 bg-background"
                    >
                        <option value="all">All</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>

            {/* Active filters display */}
            {(filters.category !== 'all' || filters.date !== 'all' || filters.completion !== 'all') && (
                <div className="mt-3 flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-foreground/60">Active filters:</span>
                    {filters.category !== 'all' && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-signal/10 text-signal-dark">
                            Category: {filters.category}
                        </span>
                    )}
                    {filters.date !== 'all' && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-signal/10 text-signal-dark">
                            Date: {filters.date}
                        </span>
                    )}
                    {filters.completion !== 'all' && (
                        <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-signal/10 text-signal-dark">
                            Status: {filters.completion}
                        </span>
                    )}
                    <button
                        onClick={() => {
                            const resetFilters = { category: 'all' as const, date: 'all' as const, completion: 'all' as const };
                            setFilters(resetFilters);
                            onFilterChange(resetFilters);
                        }}
                        className="text-xs text-signal hover:text-signal-dark underline"
                    >
                        Clear all
                    </button>
                </div>
            )}
        </div>
    );
}

/**
 * Chart utility functions for interruption tracking
 * Provides data aggregation for daily metrics and source analysis
 */

import { Interruption, DailyData, SourceAnalysis, InterruptionSource } from '@/types';

/**
 * Aggregate interruptions by day for the specified time range
 * Returns daily counts for each day in the range, including days with zero interruptions
 * 
 * @param interruptions - Array of interruption records
 * @param days - Number of days to include (default: 30)
 * @returns Array of daily data sorted by date ascending
 */
export function aggregateByDay(
    interruptions: Interruption[],
    days: number = 30
): DailyData[] {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);

    // Initialize all days in range with count of 0
    const dailyMap = new Map<string, number>();
    for (let i = 0; i < days; i++) {
        const date = new Date(endDate);
        date.setDate(endDate.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        dailyMap.set(dateStr, 0);
    }

    // Count interruptions per day (convert UTC timestamp to local date)
    interruptions
        .filter(i => new Date(i.timestamp) >= startDate)
        .forEach(i => {
            const date = new Date(i.timestamp).toISOString().split('T')[0];
            dailyMap.set(date, (dailyMap.get(date) || 0) + 1);
        });

    // Convert to array and sort by date ascending
    return Array.from(dailyMap.entries())
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Aggregate interruptions by source type
 * Returns source analysis with counts and percentages, sorted by frequency descending
 * 
 * @param interruptions - Array of interruption records
 * @returns Array of source analysis sorted by count descending (most frequent first)
 */
export function aggregateBySource(
    interruptions: Interruption[]
): SourceAnalysis[] {
    const sourceMap = new Map<InterruptionSource, number>();

    // Count interruptions per source
    interruptions.forEach(i => {
        sourceMap.set(i.source, (sourceMap.get(i.source) || 0) + 1);
    });

    // Calculate percentages and convert to array
    const total = interruptions.length;
    return Array.from(sourceMap.entries())
        .map(([source, count]) => ({
            source,
            count,
            percentage: total > 0 ? (count / total) * 100 : 0,
        }))
        .sort((a, b) => b.count - a.count); // Sort by count descending
}

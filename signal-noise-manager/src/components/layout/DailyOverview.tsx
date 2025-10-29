'use client';

import type { Task } from '@/types';
import { SignalIndicator } from '../tasks/SignalIndicator';
import { getTodaySignalCount, getRemainingSignalSlots } from '@/lib/utils/signalLimit';
import { useInterruptions } from '@/lib/hooks/useInterruptions';

interface DailyOverviewProps {
    tasks: Task[];
}

export function DailyOverview({ tasks }: DailyOverviewProps) {
    const signalCount = getTodaySignalCount(tasks);
    const remainingSlots = getRemainingSignalSlots(tasks, new Date().toISOString().split('T')[0]);
    const { interruptions } = useInterruptions();

    // Get today's date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];

    // Count today's interruptions
    const todayInterruptionCount = interruptions.filter(interruption => {
        const interruptionDate = new Date(interruption.timestamp).toISOString().split('T')[0];
        return interruptionDate === today;
    }).length;

    // Get today's signals
    const todaySignals = tasks.filter(
        task =>
            task.categorization === 'signal' &&
            task.assignedDate === new Date().toISOString().split('T')[0] &&
            !task.completed
    );

    return (
        <div className="bg-gradient-to-br from-signal/10 to-signal/5 rounded-xl p-6 border-2 border-signal/20">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <span aria-hidden="true">⚡</span>
                    Today&apos;s Signals
                </h2>
                <div className="text-right">
                    <div className="text-3xl font-bold text-signal">
                        {signalCount}/3
                    </div>
                    <p className="text-sm text-foreground/60">
                        {remainingSlots} {remainingSlots === 1 ? 'slot' : 'slots'} remaining
                    </p>
                </div>
            </div>

            {/* Signal slots visualization */}
            <div className="flex gap-2 mb-4" aria-label="Signal slots">
                {[0, 1, 2].map(index => (
                    <div
                        key={index}
                        className={`
              flex-1 h-3 rounded-full transition-all
              ${index < signalCount
                                ? 'bg-signal'
                                : 'bg-foreground/10'
                            }
            `}
                        aria-label={`Signal slot ${index + 1}${index < signalCount ? ' filled' : ' empty'}`}
                    />
                ))}
            </div>

            {/* Today's signal tasks */}
            {todaySignals.length > 0 ? (
                <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-foreground/70 uppercase tracking-wide mb-3">
                        Focus on these today:
                    </h3>
                    {todaySignals.map(task => (
                        <div
                            key={task.id}
                            className="p-3 bg-background rounded-lg border border-signal/20"
                        >
                            <div className="flex items-start gap-2">
                                <span className="text-lg" aria-hidden="true">⚡</span>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-foreground">{task.title}</h4>
                                    {task.description && (
                                        <p className="text-sm text-foreground/70 mt-1 line-clamp-2">
                                            {task.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-8 text-foreground/60">
                    <p className="text-lg">No signals set for today</p>
                    <p className="text-sm mt-1">Add up to 3 critical tasks to focus on</p>
                </div>
            )}

            {/* Status message */}
            {signalCount === 3 && (
                <div className="mt-4 p-3 bg-signal/10 rounded-lg border border-signal/30">
                    <p className="text-sm text-signal-dark font-medium">
                        ✓ All signal slots filled! Focus on completing these critical tasks.
                    </p>
                </div>
            )}

            {/* Today's interruption count */}
            {todayInterruptionCount > 0 && (
                <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="text-sm text-yellow-800 font-medium">
                        ⚠️ {todayInterruptionCount} {todayInterruptionCount === 1 ? 'interruption' : 'interruptions'} logged today
                    </p>
                </div>
            )}
        </div>
    );
}

'use client';

interface SignalIndicatorProps {
    categorization: 'signal' | 'noise';
    size?: 'sm' | 'md' | 'lg';
    showLabel?: boolean;
}

export function SignalIndicator({
    categorization,
    size = 'md',
    showLabel = true
}: SignalIndicatorProps) {
    const isSignal = categorization === 'signal';

    const sizeClasses = {
        sm: 'text-xs px-1.5 py-0.5',
        md: 'text-sm px-2 py-1',
        lg: 'text-base px-3 py-1.5',
    };

    return (
        <span
            className={`
        inline-flex items-center gap-1 rounded font-medium
        ${sizeClasses[size]}
        ${isSignal
                    ? 'bg-signal text-white'
                    : 'bg-noise text-white'
                }
      `}
            role="status"
            aria-label={`Task category: ${categorization}`}
        >
            <span aria-hidden="true">
                {isSignal ? '⚡' : '📋'}
            </span>
            {showLabel && (
                <span>
                    {isSignal ? 'Signal' : 'Noise'}
                </span>
            )}
        </span>
    );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { StorageService } from '@/lib/storage/localStorage';

export function Navigation() {
    const pathname = usePathname();
    const [showExportMenu, setShowExportMenu] = useState(false);

    const isActive = (path: string) => pathname === path;

    const handleExport = () => {
        const data = StorageService.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `signal-noise-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setShowExportMenu(false);
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json';
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;

            try {
                const text = await file.text();
                const data = JSON.parse(text);

                if (confirm('This will replace all current data. Are you sure?')) {
                    StorageService.importData(data);
                    window.location.reload(); // Reload to sync state
                }
            } catch (error) {
                alert('Failed to import data. Please check the file format.');
                console.error('Import error:', error);
            }
        };
        input.click();
        setShowExportMenu(false);
    };

    return (
        <nav className="bg-foreground/5 border-b border-foreground/10 sticky top-0 z-40 backdrop-blur-sm">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo/Brand */}
                    <Link href="/" className="text-xl font-bold text-signal hover:text-signal-dark transition">
                        Signal/Noise
                    </Link>

                    {/* Navigation links */}
                    <div className="flex items-center gap-1">
                        <Link
                            href="/"
                            className={`px-4 py-2 rounded font-medium transition ${isActive('/')
                                ? 'bg-signal text-white'
                                : 'text-foreground/70 hover:text-foreground hover:bg-foreground/10'
                                }`}
                        >
                            Dashboard
                        </Link>
                        <Link
                            href="/tasks"
                            className={`px-4 py-2 rounded font-medium transition ${isActive('/tasks')
                                ? 'bg-signal text-white'
                                : 'text-foreground/70 hover:text-foreground hover:bg-foreground/10'
                                }`}
                        >
                            Tasks
                        </Link>
                        <Link
                            href="/goals"
                            className={`px-4 py-2 rounded font-medium transition ${isActive('/goals')
                                ? 'bg-signal text-white'
                                : 'text-foreground/70 hover:text-foreground hover:bg-foreground/10'
                                }`}
                        >
                            Goals
                        </Link>
                        <Link
                            href="/impediments"
                            className={`px-4 py-2 rounded font-medium transition ${isActive('/impediments')
                                ? 'bg-signal text-white'
                                : 'text-foreground/70 hover:text-foreground hover:bg-foreground/10'
                                }`}
                        >
                            Impediments
                        </Link>
                        <Link
                            href="/interruptions"
                            className={`px-4 py-2 rounded font-medium transition ${isActive('/interruptions')
                                ? 'bg-signal text-white'
                                : 'text-foreground/70 hover:text-foreground hover:bg-foreground/10'
                                }`}
                        >
                            Interruptions
                        </Link>

                        {/* Data menu */}
                        <div className="relative">
                            <button
                                onClick={() => setShowExportMenu(!showExportMenu)}
                                className="px-4 py-2 rounded font-medium text-foreground/70 hover:text-foreground hover:bg-foreground/10 transition"
                                aria-label="Data management"
                            >
                                ⚙️ Data
                            </button>

                            {showExportMenu && (
                                <>
                                    <div
                                        className="fixed inset-0 z-40"
                                        onClick={() => setShowExportMenu(false)}
                                    />
                                    <div className="absolute right-0 mt-2 w-48 bg-background border border-foreground/20 rounded-lg shadow-lg z-50 overflow-hidden">
                                        <button
                                            onClick={handleExport}
                                            className="w-full px-4 py-2 text-left text-sm hover:bg-foreground/10 transition"
                                        >
                                            📥 Export Data
                                        </button>
                                        <button
                                            onClick={handleImport}
                                            className="w-full px-4 py-2 text-left text-sm hover:bg-foreground/10 transition"
                                        >
                                            📤 Import Data
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}

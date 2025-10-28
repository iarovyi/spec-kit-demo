import { Metadata } from 'next';
import { InterruptionForm } from '@/components/interruptions/InterruptionForm';
import { InterruptionList } from '@/components/interruptions/InterruptionList';

export const metadata: Metadata = {
    title: 'Interruptions | Signal/Noise Time Manager',
    description: 'Track and analyze interruptions to measure distraction levels',
};

export default function InterruptionsPage() {
    return (
        <main className="container mx-auto p-4 max-w-4xl">
            <h1 className="text-3xl font-bold mb-6">Interruptions</h1>
            <p className="text-gray-600 mb-8">
                Track interruptions to measure distraction levels and analyze patterns.
            </p>

            <InterruptionForm />
            <InterruptionList />
        </main>
    );
}
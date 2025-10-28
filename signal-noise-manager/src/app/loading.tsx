export default function Loading() {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-signal border-t-transparent mb-4" />
                <p className="text-foreground/70">Loading...</p>
            </div>
        </div>
    );
}

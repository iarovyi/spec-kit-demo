import type { StorageNoticeKind } from "@/lib/plannerTypes";

const messages: Partial<Record<StorageNoticeKind, string>> = {
  unavailable: "Same-device storage is unavailable. Changes will work for this visit but may not persist after closing the browser.",
  failed: "The planner could not save the latest change. Storage may be full or blocked, so this visit is using memory where possible.",
  cleared: "No saved planner data was found for this browser profile. You can start a new same-device plan.",
  invalid: "Saved planner data was invalid and could not be restored. A fresh same-device plan is ready."
};

export function StorageNotice({ kind }: Readonly<{ kind: StorageNoticeKind }>) {
  const message = messages[kind];

  if (!message) {
    return null;
  }

  return (
    <section className="notice" data-tone={kind === "cleared" ? "info" : "warning"} aria-live="polite">
      <strong>Storage status:</strong> {message}
    </section>
  );
}
"use client";

import { useState } from "react";
import { usePlannerStore } from "@/lib/plannerStore";
import type { Impediment } from "@/lib/plannerTypes";

function ImpedimentForm({ impediment, onSave, onCancel }: { impediment?: Impediment; onSave: (values: { title: string; description: string }) => boolean; onCancel?: () => void }) {
  const [title, setTitle] = useState(impediment?.title ?? "");
  const [description, setDescription] = useState(impediment?.description ?? "");

  return (
    <form className="form-grid" onSubmit={(event) => {
      event.preventDefault();
      if (onSave({ title, description }) && !impediment) {
        setTitle("");
        setDescription("");
      }
    }}>
      <label className="field"><span>Impediment title</span><input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
      <label className="field"><span>Description</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} /></label>
      <div className="actions"><button type="submit">{impediment ? "Save impediment" : "Add impediment"}</button>{onCancel ? <button className="secondary" type="button" onClick={onCancel}>Cancel</button> : null}</div>
    </form>
  );
}

export function ImpedimentList() {
  const planner = usePlannerStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const active = planner.snapshot.impediments.filter((impediment) => impediment.status === "active");
  const resolved = planner.snapshot.impediments.filter((impediment) => impediment.status === "resolved");

  if (!planner.isReady) {
    return <section className="section" aria-live="polite">Loading same-device planner...</section>;
  }

  function renderImpediment(impediment: Impediment) {
    return (
      <li className="record-item" data-status={impediment.status} key={impediment.id}>
        {editingId === impediment.id ? <ImpedimentForm impediment={impediment} onSave={(values) => { const saved = planner.updateImpediment(impediment.id, values); if (saved) setEditingId(null); return saved; }} onCancel={() => setEditingId(null)} /> : <>
          <p className="record-title">{impediment.title}</p>
          {impediment.description ? <p className="record-notes">{impediment.description}</p> : null}
          <div className="meta-row"><span className={`pill ${impediment.status}`}>{impediment.status}</span></div>
          <div className="actions"><button className="secondary" type="button" onClick={() => setEditingId(impediment.id)}>Edit</button>{impediment.status === "active" ? <button className="secondary" type="button" onClick={() => planner.setImpedimentStatus(impediment.id, "resolved")}>Resolve</button> : <button className="secondary" type="button" onClick={() => planner.setImpedimentStatus(impediment.id, "active")}>Reopen</button>}<button className="danger" type="button" onClick={() => planner.deleteImpediment(impediment.id)}>Delete</button></div>
        </>}
      </li>
    );
  }

  return <div className="stack"><section className="section"><h2>Create impediment</h2><ImpedimentForm onSave={planner.addImpediment} /></section><section className="section"><h2>Active impediments</h2>{active.length === 0 ? <p className="empty">No active impediments yet.</p> : null}<ul className="record-list">{active.map(renderImpediment)}</ul></section><section className="section"><h2>Resolved impediments</h2>{resolved.length === 0 ? <p className="empty">Resolved impediments will appear here.</p> : null}<ul className="record-list">{resolved.map(renderImpediment)}</ul></section></div>;
}
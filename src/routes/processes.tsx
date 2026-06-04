import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, RotateCcw, Database, Save, X } from "lucide-react";
import { useProcesses } from "@/lib/process-store";
import type { Process } from "@/lib/scheduler";

export const Route = createFileRoute("/processes")({
  head: () => ({
    meta: [
      { title: "Process Management — CPU Scheduler" },
      {
        name: "description",
        content: "Add, edit, and remove processes used in CPU scheduling simulation.",
      },
      { property: "og:title", content: "Process Management — CPU Scheduler" },
      {
        property: "og:description",
        content: "Add, edit, and remove processes used in CPU scheduling simulation.",
      },
      { property: "og:url", content: "https://cpu-schedular-1.lovable.app/processes" },
    ],
    links: [
      { rel: "canonical", href: "https://cpu-schedular-1.lovable.app/processes" },
    ],
  }),
  component: ProcessesPage,
});

interface FormState {
  id: string;
  arrival: string;
  burst: string;
  priority: string;
}
const empty: FormState = { id: "", arrival: "", burst: "", priority: "" };

function ProcessesPage() {
  const { processes, addProcess, removeProcess, updateProcess, loadSample, clear } =
    useProcesses();
  const [form, setForm] = useState<FormState>(empty);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  function validate(): Process | null {
    setError(null);
    const id = form.id.trim();
    const arrival = Number(form.arrival);
    const burst = Number(form.burst);
    const priority = Number(form.priority);
    if (!id) return setError("Process ID is required."), null;
    if (id.length > 8) return setError("Process ID must be 8 chars or less."), null;
    if (Number.isNaN(arrival) || arrival < 0)
      return setError("Arrival time must be a number ≥ 0."), null;
    if (Number.isNaN(burst) || burst <= 0)
      return setError("Burst time must be a positive number."), null;
    if (Number.isNaN(priority) || priority < 1 || priority > 10)
      return setError("Priority must be between 1 (highest) and 10 (lowest)."), null;
    if (
      !editingId &&
      processes.some((p) => p.id.toLowerCase() === id.toLowerCase())
    )
      return setError("Process ID already exists."), null;
    return { id, arrival, burst, priority };
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const valid = validate();
    if (!valid) return;
    if (editingId) {
      updateProcess(editingId, valid);
      setEditingId(null);
    } else {
      addProcess(valid);
    }
    setForm(empty);
  }

  function startEdit(p: Process) {
    setEditingId(p.id);
    setForm({
      id: p.id,
      arrival: String(p.arrival),
      burst: String(p.burst),
      priority: String(p.priority),
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(empty);
    setError(null);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Process Management</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Define the processes that will be scheduled by the CPU.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadSample}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm hover:bg-muted"
          >
            <Database className="h-4 w-4" /> Load Sample
          </button>
          <button
            onClick={clear}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm hover:bg-muted"
          >
            <RotateCcw className="h-4 w-4" /> Clear All
          </button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <form
          onSubmit={onSubmit}
          className="rounded-lg border border-border bg-card p-5 space-y-4 h-fit"
        >
          <h2 className="font-semibold">
            {editingId ? `Edit Process ${editingId}` : "Add New Process"}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Process ID">
              <input
                value={form.id}
                disabled={!!editingId}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="P1"
                className="input"
              />
            </Field>
            <Field label="Priority (1–10)">
              <input
                type="number"
                min={1}
                max={10}
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                placeholder="3"
                className="input"
              />
            </Field>
            <Field label="Arrival Time">
              <input
                type="number"
                min={0}
                value={form.arrival}
                onChange={(e) => setForm({ ...form, arrival: e.target.value })}
                placeholder="0"
                className="input"
              />
            </Field>
            <Field label="Burst Time">
              <input
                type="number"
                min={1}
                value={form.burst}
                onChange={(e) => setForm({ ...form, burst: e.target.value })}
                placeholder="5"
                className="input"
              />
            </Field>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Note: lower priority value = higher priority (1 is highest).
          </p>
          {error && (
            <p className="text-xs text-destructive bg-destructive/10 px-3 py-2 rounded">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? "Save Changes" : "Add Process"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
            )}
          </div>
          <style>{`.input{width:100%;border:1px solid var(--border);background:var(--background);border-radius:6px;padding:8px 10px;font-size:14px;outline:none}.input:focus{border-color:var(--primary)}.input:disabled{opacity:.6}`}</style>
        </form>

        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="px-5 py-3 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold">Process Table</h2>
            <span className="text-xs text-muted-foreground">
              {processes.length} process{processes.length === 1 ? "" : "es"}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <Th>PID</Th>
                  <Th>Arrival</Th>
                  <Th>Burst</Th>
                  <Th>Priority</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {processes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-muted-foreground py-10">
                      No processes yet. Add one or load the sample dataset.
                    </td>
                  </tr>
                ) : (
                  processes.map((p) => (
                    <tr
                      key={p.id}
                      className="border-t border-border hover:bg-muted/30"
                    >
                      <Td className="font-medium">{p.id}</Td>
                      <Td>{p.arrival}</Td>
                      <Td>{p.burst}</Td>
                      <Td>
                        <span className="inline-flex items-center rounded-full bg-accent text-accent-foreground px-2 py-0.5 text-xs">
                          {p.priority}
                        </span>
                      </Td>
                      <Td className="text-right">
                        <button
                          onClick={() => startEdit(p)}
                          className="text-xs text-primary hover:underline mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => removeProcess(p.id)}
                          className="text-xs text-destructive hover:underline inline-flex items-center gap-1"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </Td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-foreground/80">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <th className={`text-left font-medium px-4 py-2 ${className}`}>{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-2 ${className}`}>{children}</td>;
}

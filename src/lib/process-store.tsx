import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Process, SAMPLE_PROCESSES } from "./scheduler";

interface Ctx {
  processes: Process[];
  setProcesses: (p: Process[]) => void;
  addProcess: (p: Process) => void;
  updateProcess: (id: string, p: Partial<Process>) => void;
  removeProcess: (id: string) => void;
  loadSample: () => void;
  clear: () => void;
  agingEnabled: boolean;
  setAgingEnabled: (b: boolean) => void;
  agingInterval: number;
  setAgingInterval: (n: number) => void;
}

const ProcessCtx = createContext<Ctx | null>(null);
// Bumped to v2 so the new sample dataset + default aging interval
// take effect for users who already loaded the old version.
const STORAGE_KEY = "scheduler_processes_v2";

export function ProcessProvider({ children }: { children: ReactNode }) {
  const [processes, setProcesses] = useState<Process[]>(SAMPLE_PROCESSES);
  const [agingEnabled, setAgingEnabled] = useState(true);
  // 3 time units is the sweet spot for our demo dataset — small
  // enough that the low-priority job actually catches up.
  const [agingInterval, setAgingInterval] = useState(3);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.processes)) setProcesses(parsed.processes);
        if (typeof parsed.agingEnabled === "boolean") setAgingEnabled(parsed.agingEnabled);
        if (typeof parsed.agingInterval === "number") setAgingInterval(parsed.agingInterval);
      }
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ processes, agingEnabled, agingInterval }),
    );
  }, [processes, agingEnabled, agingInterval]);

  const value: Ctx = {
    processes,
    setProcesses,
    addProcess: (p) => setProcesses((prev) => [...prev, p]),
    updateProcess: (id, patch) =>
      setProcesses((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p))),
    removeProcess: (id) => setProcesses((prev) => prev.filter((p) => p.id !== id)),
    loadSample: () => setProcesses(SAMPLE_PROCESSES.map((p) => ({ ...p }))),
    clear: () => setProcesses([]),
    agingEnabled,
    setAgingEnabled,
    agingInterval,
    setAgingInterval,
  };

  return <ProcessCtx.Provider value={value}>{children}</ProcessCtx.Provider>;
}

export function useProcesses() {
  const ctx = useContext(ProcessCtx);
  if (!ctx) throw new Error("useProcesses must be used inside ProcessProvider");
  return ctx;
}

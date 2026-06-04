// Priority-Based Preemptive Scheduling with Aging
// ------------------------------------------------
// Convention: a SMALLER priority value means a HIGHER priority
// (this is the textbook OS convention used by Galvin/Silberschatz).
//
// Aging: any process sitting in the ready queue accumulates "age".
// After every `agingInterval` time units of waiting, we bump its
// priority up by 1 (i.e. decrement the priority number). This
// guarantees that even the lowest-priority process eventually
// becomes important enough to be picked, so it never starves.

export interface Process {
  id: string;
  arrival: number;
  burst: number;
  priority: number; // base priority — lower number = more important
}

export interface TimelineSlice {
  pid: string; // process id, or "IDLE"
  start: number;
  end: number;
}

export interface ProcessStats {
  id: string;
  arrival: number;
  burst: number;
  basePriority: number;
  finalPriority: number; // after all aging adjustments
  completion: number;
  turnaround: number;
  waiting: number;
  response: number;
}

export type ExecEvent =
  | { type: "aging"; time: number; pid: string; from: number; to: number }
  | { type: "preempt"; time: number; from: string; to: string }
  | { type: "dispatch"; time: number; pid: string }
  | { type: "complete"; time: number; pid: string };

export interface SimulationResult {
  timeline: TimelineSlice[];
  stats: ProcessStats[];
  avgWaiting: number;
  avgTurnaround: number;
  avgResponse: number;
  cpuUtilization: number;
  throughput: number;
  totalTime: number;
  agingEvents: { time: number; pid: string; from: number; to: number }[];
  events: ExecEvent[];
}

export interface SchedulerConfig {
  agingEnabled: boolean;
  agingInterval: number; // wait-units that trigger one priority bump
}

// Main simulator. Time advances in 1-unit ticks so the Gantt chart
// is easy to read for a college viva demo.
export function simulate(
  processes: Process[],
  config: SchedulerConfig,
): SimulationResult {
  if (processes.length === 0) {
    return {
      timeline: [],
      stats: [],
      avgWaiting: 0,
      avgTurnaround: 0,
      avgResponse: 0,
      cpuUtilization: 0,
      throughput: 0,
      totalTime: 0,
      agingEvents: [],
      events: [],
    };
  }

  // Per-process working state. We keep the original priority
  // separately so the report can show "base" vs "final" priority.
  const state = processes.map((p) => ({
    ...p,
    remaining: p.burst,
    currentPriority: p.priority,
    waitTime: 0,
    waitSinceLastAge: 0,
    completion: 0,
    firstRun: -1,
  }));

  const timeline: TimelineSlice[] = [];
  const agingEvents: SimulationResult["agingEvents"] = [];
  const events: ExecEvent[] = [];
  const totalBurst = processes.reduce((s, p) => s + p.burst, 0);

  let time = Math.min(...processes.map((p) => p.arrival));
  let completed = 0;
  let idleTime = 0;
  let lastPid: string | null = null;
  let lastRunner: string | null = null;

  // Safety bound — keeps a malformed input from looping forever.
  const safetyBound = totalBurst + processes.length * 1000 + 1000;

  while (completed < state.length && time < safetyBound) {
    // 1. Figure out which processes have arrived and still need CPU
    const ready = state.filter((p) => p.arrival <= time && p.remaining > 0);

    // 2. Apply aging FIRST so the bumped priority is used in this
    //    tick's selection (this is the fix for the previous version
    //    where aging only affected the next tick).
    if (config.agingEnabled) {
      for (const p of ready) {
        while (
          p.waitSinceLastAge >= config.agingInterval &&
          p.currentPriority > 1
        ) {
          const from = p.currentPriority;
          p.currentPriority -= 1;
          p.waitSinceLastAge -= config.agingInterval;
          agingEvents.push({ time, pid: p.id, from, to: p.currentPriority });
          events.push({ type: "aging", time, pid: p.id, from, to: p.currentPriority });
        }
      }
    }

    // 3. CPU idle if no one is ready
    if (ready.length === 0) {
      if (lastPid === "IDLE") {
        timeline[timeline.length - 1].end = time + 1;
      } else {
        timeline.push({ pid: "IDLE", start: time, end: time + 1 });
      }
      lastPid = "IDLE";
      lastRunner = null;
      idleTime += 1;
      time += 1;
      continue;
    }

    // 4. Pick the highest-priority ready process. Tie-break by
    //    arrival, then by id, so the schedule is deterministic.
    ready.sort(
      (a, b) =>
        a.currentPriority - b.currentPriority ||
        a.arrival - b.arrival ||
        a.id.localeCompare(b.id),
    );
    const running = ready[0];

    // 5. Bookkeeping: record dispatch / preemption events
    if (lastRunner && lastRunner !== running.id) {
      events.push({ type: "preempt", time, from: lastRunner, to: running.id });
    } else if (!lastRunner) {
      events.push({ type: "dispatch", time, pid: running.id });
    }
    if (running.firstRun === -1) running.firstRun = time;

    // 6. Append to Gantt timeline (merge consecutive slices)
    if (lastPid === running.id) {
      timeline[timeline.length - 1].end = time + 1;
    } else {
      timeline.push({ pid: running.id, start: time, end: time + 1 });
    }
    lastPid = running.id;
    lastRunner = running.id;

    // 7. Run for 1 time unit
    running.remaining -= 1;
    running.waitSinceLastAge = 0; // running resets the aging counter

    // 8. Every other ready process waits this tick
    for (const p of ready) {
      if (p.id === running.id) continue;
      p.waitTime += 1;
      if (config.agingEnabled) p.waitSinceLastAge += 1;
    }

    time += 1;

    // 9. Did the running process finish?
    if (running.remaining === 0) {
      running.completion = time;
      completed += 1;
      events.push({ type: "complete", time, pid: running.id });
      lastRunner = null; // CPU is free again
    }
  }

  // Compute per-process metrics
  const stats: ProcessStats[] = state.map((p) => {
    const turnaround = p.completion - p.arrival;
    const waiting = turnaround - p.burst;
    const response = p.firstRun === -1 ? 0 : p.firstRun - p.arrival;
    return {
      id: p.id,
      arrival: p.arrival,
      burst: p.burst,
      basePriority: p.priority,
      finalPriority: p.currentPriority,
      completion: p.completion,
      turnaround,
      waiting,
      response,
    };
  });

  const totalTime = time;
  const avg = (k: keyof ProcessStats) =>
    stats.reduce((s, x) => s + (x[k] as number), 0) / stats.length;

  return {
    timeline,
    stats,
    avgWaiting: avg("waiting"),
    avgTurnaround: avg("turnaround"),
    avgResponse: avg("response"),
    cpuUtilization: totalTime > 0 ? ((totalTime - idleTime) / totalTime) * 100 : 0,
    throughput: totalTime > 0 ? stats.length / totalTime : 0,
    totalTime,
    agingEvents,
    events,
  };
}

// Realistic dataset for the demo. Built so that without aging the
// low-priority P1 starves badly behind a queue of high-priority jobs;
// turning aging ON visibly reduces both average waiting time and the
// worst-case waiting time.
export const SAMPLE_PROCESSES: Process[] = [
  { id: "P1", arrival: 0, burst: 2, priority: 5 },
  { id: "P2", arrival: 0, burst: 7, priority: 1 },
  { id: "P3", arrival: 1, burst: 6, priority: 1 },
  { id: "P4", arrival: 2, burst: 8, priority: 1 },
  { id: "P5", arrival: 3, burst: 5, priority: 2 },
];

import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useProcesses } from "@/lib/process-store";
import { simulate } from "@/lib/scheduler";
import { GanttChart } from "@/components/GanttChart";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Download } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const Route = createFileRoute("/results")({
  head: () => ({
    meta: [
      { title: "Results & Performance Analysis — CPU Scheduler" },
      {
        name: "description",
        content:
          "Compare scheduling performance with and without aging — waiting time, CPU utilization, throughput.",
      },
      { property: "og:title", content: "Results & Performance Analysis — CPU Scheduler" },
      {
        property: "og:description",
        content:
          "Compare scheduling performance with and without aging — waiting time, CPU utilization, throughput.",
      },
      { property: "og:url", content: "https://cpu-schedular-1.lovable.app/results" },
    ],
    links: [
      { rel: "canonical", href: "https://cpu-schedular-1.lovable.app/results" },
    ],
  }),
  component: ResultsPage,
});

function ResultsPage() {
  const { processes, agingInterval } = useProcesses();

  const a = useMemo(
    () => simulate(processes, { agingEnabled: false, agingInterval }),
    [processes, agingInterval],
  );
  const b = useMemo(
    () => simulate(processes, { agingEnabled: true, agingInterval }),
    [processes, agingInterval],
  );

  // Per-process comparison data for the bar chart
  const perProcess = a.stats.map((s, i) => ({
    pid: s.id,
    "Waiting (no aging)": s.waiting,
    "Waiting (aging)": b.stats[i]?.waiting ?? 0,
    "Turnaround (no aging)": s.turnaround,
    "Turnaround (aging)": b.stats[i]?.turnaround ?? 0,
  }));

  const avgData = [
    { metric: "Avg Waiting", "No Aging": a.avgWaiting, Aging: b.avgWaiting },
    { metric: "Avg Turnaround", "No Aging": a.avgTurnaround, Aging: b.avgTurnaround },
    { metric: "Avg Response", "No Aging": a.avgResponse, Aging: b.avgResponse },
  ];

  function downloadPdf() {
    const doc = new jsPDF();
    const now = new Date().toLocaleString();

    doc.setFontSize(16);
    doc.text("CPU Scheduling — Results Report", 14, 18);
    doc.setFontSize(10);
    doc.setTextColor(110);
    doc.text(
      "Priority-Based Preemptive Scheduling with Aging",
      14,
      25,
    );
    doc.text(`Generated: ${now}`, 14, 31);
    doc.setTextColor(0);

    // Process input table
    autoTable(doc, {
      startY: 38,
      head: [["PID", "Arrival", "Burst", "Priority"]],
      body: processes.map((p) => [p.id, p.arrival, p.burst, p.priority]),
      headStyles: { fillColor: [60, 60, 80] },
      styles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    // Summary comparison
    autoTable(doc, {
      head: [["Metric", "Without Aging", "With Aging"]],
      body: [
        ["Avg Waiting Time", a.avgWaiting.toFixed(2), b.avgWaiting.toFixed(2)],
        ["Avg Turnaround Time", a.avgTurnaround.toFixed(2), b.avgTurnaround.toFixed(2)],
        ["Avg Response Time", a.avgResponse.toFixed(2), b.avgResponse.toFixed(2)],
        ["CPU Utilization (%)", a.cpuUtilization.toFixed(2), b.cpuUtilization.toFixed(2)],
        ["Throughput", a.throughput.toFixed(3), b.throughput.toFixed(3)],
      ],
      headStyles: { fillColor: [60, 60, 80] },
      styles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    // Per-process metrics — with aging
    doc.setFontSize(11);
    doc.text("Per-Process Metrics (With Aging)", 14, (doc as any).lastAutoTable.finalY + 8);
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 11,
      head: [["PID", "AT", "BT", "Base Pri", "Final Pri", "CT", "TAT", "WT", "RT"]],
      body: b.stats.map((s) => [
        s.id,
        s.arrival,
        s.burst,
        s.basePriority,
        s.finalPriority,
        s.completion,
        s.turnaround,
        s.waiting,
        s.response,
      ]),
      headStyles: { fillColor: [60, 60, 80] },
      styles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });

    doc.save("cpu-scheduling-results.pdf");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Results & Performance Analysis</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Side-by-side comparison of the scheduler with and without the aging mechanism.
          </p>
        </div>
        <button
          onClick={downloadPdf}
          disabled={processes.length === 0}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          <Download className="h-4 w-4" /> Download PDF Report
        </button>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Without Aging" result={a} />
        <Panel title="With Aging" result={b} />
      </div>

      {processes.length > 0 && (
        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold mb-3">Average Metrics — Bar Chart</h2>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={avgData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 6,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="No Aging" fill="oklch(0.65 0.18 30)" />
                <Bar dataKey="Aging" fill="oklch(0.65 0.16 250)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {processes.length > 0 && (
        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold mb-3">Per-Process Waiting & Turnaround</h2>
          <div className="w-full h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perProcess} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="pid" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 6,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Waiting (no aging)" fill="oklch(0.72 0.16 80)" />
                <Bar dataKey="Waiting (aging)" fill="oklch(0.65 0.16 250)" />
                <Bar dataKey="Turnaround (no aging)" fill="oklch(0.65 0.18 30)" />
                <Bar dataKey="Turnaround (aging)" fill="oklch(0.7 0.15 140)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-semibold mb-3">Comparison Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Metric</th>
                <th className="text-left px-3 py-2 font-medium">Without Aging</th>
                <th className="text-left px-3 py-2 font-medium">With Aging</th>
                <th className="text-left px-3 py-2 font-medium">Improvement</th>
              </tr>
            </thead>
            <tbody>
              <Row label="Avg Waiting Time" before={a.avgWaiting} after={b.avgWaiting} />
              <Row label="Avg Turnaround Time" before={a.avgTurnaround} after={b.avgTurnaround} />
              <Row label="Avg Response Time" before={a.avgResponse} after={b.avgResponse} />
              <Row label="CPU Utilization (%)" before={a.cpuUtilization} after={b.cpuUtilization} higherBetter />
              <Row label="Throughput (proc/unit)" before={a.throughput} after={b.throughput} higherBetter precision={3} />
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="font-semibold mb-2">Conclusion</h2>
        <p className="text-sm text-muted-foreground">
          Priority-based preemptive scheduling responds quickly to high-priority
          tasks but can starve low-priority ones. Adding the aging technique
          gradually raises the priority of waiting processes, which usually
          reduces the average waiting time across all processes and ensures every
          process eventually gets the CPU.
        </p>
      </section>
    </div>
  );
}

function Panel({
  title,
  result,
}: {
  title: string;
  result: ReturnType<typeof simulate>;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 space-y-4">
      <h3 className="font-semibold">{title}</h3>
      <GanttChart timeline={result.timeline} />
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Mini label="Avg Waiting" value={result.avgWaiting.toFixed(2)} />
        <Mini label="Avg Turnaround" value={result.avgTurnaround.toFixed(2)} />
        <Mini label="CPU Util." value={`${result.cpuUtilization.toFixed(1)}%`} />
        <Mini label="Throughput" value={result.throughput.toFixed(3)} />
      </div>
    </div>
  );
}
function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted/40 px-3 py-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
function Row({
  label,
  before,
  after,
  higherBetter = false,
  precision = 2,
}: {
  label: string;
  before: number;
  after: number;
  higherBetter?: boolean;
  precision?: number;
}) {
  // Round to the displayed precision before comparing — otherwise a
  // floating-point hair (e.g. 7.4 vs 7.40000001) shows as "Worse"
  // even though the table prints identical numbers.
  const factor = Math.pow(10, precision);
  const b = Math.round(before * factor) / factor;
  const a = Math.round(after * factor) / factor;
  const diff = Math.abs(a - b);
  const same = diff === 0;
  const improved = !same && (higherBetter ? a > b : a < b);
  const label_ = same ? "Same" : improved ? "Improved" : "Worse";
  const cls = same
    ? "bg-muted text-muted-foreground"
    : improved
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
      : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300";
  return (
    <tr className="border-t border-border">
      <td className="px-3 py-2">{label}</td>
      <td className="px-3 py-2">{before.toFixed(precision)}</td>
      <td className="px-3 py-2">{after.toFixed(precision)}</td>
      <td className="px-3 py-2">
        <span className={`text-xs font-medium px-2 py-0.5 rounded ${cls}`}>
          {label_} {!same && `(${diff.toFixed(precision)})`}
        </span>
      </td>
    </tr>
  );
}

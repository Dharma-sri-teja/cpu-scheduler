import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — CPU Scheduler Project" },
      {
        name: "description",
        content:
          "About the academic project on Priority-Based Preemptive CPU Scheduling with Starvation Avoidance using Aging.",
      },
      { property: "og:title", content: "About — CPU Scheduler Project" },
      {
        property: "og:description",
        content:
          "Problem statement, objectives, and modules of the priority-based preemptive CPU scheduling project.",
      },
      { property: "og:url", content: "https://cpu-schedular-1.lovable.app/about" },
    ],
    links: [
      { rel: "canonical", href: "https://cpu-schedular-1.lovable.app/about" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "About — CPU Scheduler Project",
          url: "https://cpu-schedular-1.lovable.app/about",
          description:
            "Educational page describing the problem of starvation in priority scheduling and how the aging technique solves it.",
          about: "Operating Systems CPU Scheduling",
        }),
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold">About the Project</h1>
        <p className="text-muted-foreground mt-2">
          A small operating-systems simulator built as a final-year academic
          submission.
        </p>
      </header>

      <section className="rounded-lg border border-border bg-card p-6 space-y-3">
        <h2 className="font-semibold">Problem Statement</h2>
        <p className="text-sm text-muted-foreground">
          Priority scheduling can cause indefinite blocking (starvation) of
          low-priority processes when high-priority processes keep arriving.
          This project demonstrates the issue and applies the
          <strong> aging technique </strong> to solve it — gradually increasing
          the priority of processes that have been waiting too long.
        </p>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 space-y-3">
        <h2 className="font-semibold">Objectives</h2>
        <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
          <li>Implement preemptive priority scheduling logic.</li>
          <li>Demonstrate process preemption visually using a Gantt chart.</li>
          <li>Apply aging to prevent starvation of low-priority processes.</li>
          <li>Compute waiting time, turnaround time, CPU utilization and throughput.</li>
          <li>Provide an interactive interface for entering custom processes.</li>
        </ul>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 space-y-3">
        <h2 className="font-semibold">Modules</h2>
        <div className="grid gap-3 md:grid-cols-3 text-sm">
          <div>
            <p className="font-medium">1. Process Management</p>
            <p className="text-muted-foreground">CRUD operations on the process list with input validation.</p>
          </div>
          <div>
            <p className="font-medium">2. Priority Scheduling</p>
            <p className="text-muted-foreground">Preemptive scheduling engine with timeline output.</p>
          </div>
          <div>
            <p className="font-medium">3. Aging Module</p>
            <p className="text-muted-foreground">Tracks waiting time and adjusts priority dynamically.</p>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 space-y-2">
        <h2 className="font-semibold">Technology</h2>
        <p className="text-sm text-muted-foreground">
          Built using React, TypeScript and TailwindCSS. The scheduling engine is
          a pure TypeScript module so the same logic can be reused outside the UI.
        </p>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 space-y-3">
        <h2 className="font-semibold">Algorithm — Priority Preemptive with Aging</h2>
        <pre className="text-xs bg-muted/60 rounded-md p-4 overflow-x-auto leading-relaxed">
{`for each time unit t:
    ready = { p in processes : p.arrival <= t and p.remaining > 0 }

    // 1. AGING — bump priority of any process that has waited too long
    for p in ready:
        if p.waitSinceLastAge >= agingInterval and p.priority > 1:
            p.priority = p.priority - 1     // lower number = higher priority
            p.waitSinceLastAge -= agingInterval

    if ready is empty:
        CPU idle for 1 unit
        continue

    // 2. PICK highest-priority process (preempt current if needed)
    running = min(ready, key = priority, arrival, id)

    // 3. RUN for 1 unit
    running.remaining -= 1
    running.waitSinceLastAge = 0
    for p in ready \\ {running}:
        p.waitTime += 1
        p.waitSinceLastAge += 1

    if running.remaining == 0:
        record completion time`}
        </pre>
      </section>

      <section className="rounded-lg border border-border bg-card p-6 space-y-3">
        <h2 className="font-semibold">Flowchart</h2>
        <pre className="text-[11px] md:text-xs bg-muted/60 rounded-md p-4 overflow-x-auto leading-relaxed font-mono">
{`           ┌─────────────────────┐
           │      START          │
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │  Read process list  │
           │ (PID, AT, BT, Pri)  │
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │ Build ready queue   │◄────────────┐
           │ at current time t   │             │
           └──────────┬──────────┘             │
                      ▼                        │
           ┌─────────────────────┐             │
           │ Apply AGING:        │             │
           │ wait >= interval ?  │             │
           │   priority -= 1     │             │
           └──────────┬──────────┘             │
                      ▼                        │
               ╱──────────────╲                │
              ╱ ready queue    ╲   yes         │
              ╲ empty ?        ╱──── CPU idle ─┤
               ╲──────────────╱                │
                      │ no                     │
                      ▼                        │
           ┌─────────────────────┐             │
           │ Pick highest        │             │
           │ priority process    │             │
           │ (preempt if needed) │             │
           └──────────┬──────────┘             │
                      ▼                        │
           ┌─────────────────────┐             │
           │ Execute for 1 unit  │             │
           │ append to Gantt     │             │
           └──────────┬──────────┘             │
                      ▼                        │
               ╱──────────────╲                │
              ╱ remaining == 0╲                │
              ╲    ?           ╱─── no ────────┤
               ╲──────────────╱                │
                      │ yes                    │
                      ▼                        │
           ┌─────────────────────┐             │
           │ Mark completed,     │             │
           │ record CT/TAT/WT    │             │
           └──────────┬──────────┘             │
                      ▼                        │
               ╱──────────────╲                │
              ╱ all processes  ╲  no           │
              ╲ completed ?    ╱───────────────┘
               ╲──────────────╱
                      │ yes
                      ▼
           ┌─────────────────────┐
           │ Compute averages,   │
           │ CPU util, throughput│
           └──────────┬──────────┘
                      ▼
           ┌─────────────────────┐
           │       END           │
           └─────────────────────┘`}
        </pre>
      </section>

      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="font-semibold mb-3">Submitted By</h2>
        <div className="grid gap-4 md:grid-cols-2 text-sm">
          <div>
            <p className="text-muted-foreground text-xs">Student Name</p>
            <p className="font-medium">[Your Name]</p>
            <p className="text-muted-foreground text-xs mt-2">Roll No.</p>
            <p className="font-medium">[Your Roll Number]</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs">Course</p>
            <p className="font-medium">B.Tech / B.E. — Computer Science &amp; Engineering</p>
            <p className="text-muted-foreground text-xs mt-2">Guide</p>
            <p className="font-medium">[Faculty Guide Name]</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-muted-foreground text-xs">Institution</p>
            <p className="font-medium">[Your College / University Name]</p>
            <p className="text-muted-foreground text-xs mt-2">Academic Year</p>
            <p className="font-medium">2025–2026</p>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground mt-4">
          Edit <code>src/routes/about.tsx</code> to fill in your actual details.
        </p>
      </section>
    </div>
  );
}

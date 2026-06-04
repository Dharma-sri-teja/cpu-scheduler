import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Cpu, PlayCircle, Clock, BarChart3, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CPU Scheduler — Priority Preemptive with Aging" },
      {
        name: "description",
        content:
          "Academic project simulating priority-based preemptive CPU scheduling with starvation avoidance using the aging technique.",
      },
      { property: "og:title", content: "CPU Scheduler — Priority Preemptive with Aging" },
      {
        property: "og:description",
        content:
          "Academic project simulating priority-based preemptive CPU scheduling with starvation avoidance using the aging technique.",
      },
      { property: "og:url", content: "https://cpu-schedular-1.lovable.app/" },
    ],
    links: [
      { rel: "canonical", href: "https://cpu-schedular-1.lovable.app/" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "CPU Scheduler Simulator",
          url: "https://cpu-schedular-1.lovable.app/",
          description:
            "Mini operating systems project demonstrating priority-based preemptive CPU scheduling with the aging technique to avoid starvation.",
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const features = [
    {
      icon: Cpu,
      title: "Process Management",
      desc: "Add, edit and delete processes with arrival, burst and priority.",
      to: "/processes",
    },
    {
      icon: PlayCircle,
      title: "Preemptive Scheduling",
      desc: "Higher priority processes preempt lower ones in real time.",
      to: "/simulation",
    },
    {
      icon: Clock,
      title: "Aging Technique",
      desc: "Gradually increases priority of waiting processes to avoid starvation.",
      to: "/aging",
    },
    {
      icon: BarChart3,
      title: "Performance Analysis",
      desc: "Average waiting time, turnaround, CPU utilization & throughput.",
      to: "/results",
    },
  ];
  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-border bg-card p-8 md:p-10 shadow-sm">
        <p className="text-xs uppercase tracking-wider text-primary font-semibold mb-2">
          Operating Systems Mini Project
        </p>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">
          Implementation of Priority-Based Preemptive Scheduling
          <br className="hidden md:block" />
          <span className="text-primary"> with Starvation Avoidance</span>
        </h1>
        <p className="mt-4 text-muted-foreground max-w-2xl">
          A simple simulator that demonstrates how the CPU schedules processes
          using priority-based preemption, and how the aging technique prevents
          low-priority processes from waiting forever.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/simulation"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Run Simulation <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center rounded-md border border-border bg-background px-5 py-2.5 text-sm font-medium hover:bg-muted"
          >
            About the Project
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <h2 className="sr-only">Project modules</h2>
        {features.map((f) => (
          <Link
            key={f.to}
            to={f.to}
            className="group rounded-lg border border-border bg-card p-5 hover:border-primary/40 hover:shadow-sm transition"
          >
            <div className="h-10 w-10 rounded-md bg-accent text-accent-foreground grid place-items-center mb-3">
              <f.icon className="h-5 w-5" />
            </div>
            <h2 className="font-semibold text-foreground text-base">{f.title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{f.desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-primary opacity-0 group-hover:opacity-100 transition">
              Open <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">Key Concepts</h2>
        <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="font-semibold text-sm">What is Priority Scheduling?</h3>
          <p className="text-sm text-muted-foreground mt-2">
            Each process is assigned a priority. The CPU picks the process with
            the highest priority (lowest numeric value) to run next.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="font-semibold text-sm">What is Preemption?</h3>
          <p className="text-sm text-muted-foreground mt-2">
            If a higher-priority process arrives while another is running, it
            interrupts the current process and takes over the CPU.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="font-semibold text-sm">What is Aging?</h3>
          <p className="text-sm text-muted-foreground mt-2">
            Aging gradually increases the priority of processes that have been
            waiting too long, so no process starves indefinitely.
          </p>
        </div>
        </div>
      </section>
    </div>
  );
}

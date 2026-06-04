import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { AppSidebar } from "@/components/AppSidebar";
import { MobileNav } from "@/components/MobileNav";
import { ProcessProvider } from "@/lib/process-store";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CPU Scheduler with Aging Simulator" },
      { name: "description", content: "Simulates priority-based preemptive CPU scheduling with aging to prevent process starvation." },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "CPU Scheduler with Aging Simulator" },
      { property: "og:description", content: "Simulates priority-based preemptive CPU scheduling with aging to prevent process starvation." },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "CPU Scheduler with Aging Simulator" },
      { name: "google-site-verification", content: "VjOrG6qARzLtqr3kNasRYjkoxmx2iDcEdmF7qtEj9jA" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "CPU Scheduler with Aging Simulator" },
      { name: "twitter:description", content: "Simulates priority-based preemptive CPU scheduling with aging to prevent process starvation." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/71528ff2-aef3-4bb9-9668-a294a36d9912/id-preview-7473dc52--88d151a0-c068-488a-8788-bc749ef2b497.lovable.app-1778730512169.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/71528ff2-aef3-4bb9-9668-a294a36d9912/id-preview-7473dc52--88d151a0-c068-488a-8788-bc749ef2b497.lovable.app-1778730512169.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "CPU Scheduler with Aging Simulator",
          url: "https://cpu-schedular-1.lovable.app",
          description:
            "Academic simulator for priority-based preemptive CPU scheduling with starvation avoidance using the aging technique.",
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ProcessProvider>
        <div className="min-h-screen flex flex-col md:flex-row bg-background">
          <AppSidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <MobileNav />
            <main className="flex-1 p-4 md:p-8">
              <Outlet />
            </main>
            <footer className="border-t border-border px-6 py-4 text-xs text-muted-foreground text-center">
              Mini Project — Priority-Based Preemptive Scheduling with Starvation Avoidance
            </footer>
          </div>
        </div>
      </ProcessProvider>
    </QueryClientProvider>
  );
}

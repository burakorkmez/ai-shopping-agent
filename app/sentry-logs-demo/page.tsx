"use client";

import * as Sentry from "@sentry/nextjs";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const SCENARIOS = [
  {
    id: "added_to_cart",
    title: "Successful agent run",
    body: "Starts a browser, searches Target, compares products and adds the pick to the cart. Ends with one wide 'Agent run completed' event.",
    levels: ["debug", "info"],
  },
  {
    id: "slow_browser",
    title: "Slow browser startup",
    body: "The remote browser takes 7–12s to start. The run still succeeds, but a warning records the latency and region.",
    levels: ["warn", "info"],
  },
  {
    id: "no_results",
    title: "Search finds nothing",
    body: "The store returns zero results for the query. Nothing is broken, which is why this is a log rather than an error.",
    levels: ["info", "warn"],
  },
  {
    id: "cart_failed",
    title: "Add to cart fails",
    body: "The last step fails after 3 attempts. Sends an error log and an error issue in the same trace, so Sentry links them.",
    levels: ["error"],
  },
  {
    id: "usage_limit",
    title: "Free plan limit hit",
    body: "A free user runs out of monthly runs and the agent never starts.",
    levels: ["warn"],
  },
] as const;

const LEVEL_COLORS: Record<string, string> = {
  debug: "bg-zinc-700 text-zinc-200",
  info: "bg-sky-900 text-sky-200",
  warn: "bg-amber-900 text-amber-200",
  error: "bg-red-900 text-red-200",
};

const TRY_IN_SENTRY = [
  ["Find every log from one run", "Open a log and click its trace, or search trace:<id> using the id below"],
  ["Only the demo data", "source:logs_demo"],
  ["Where runs end", "message:\"Agent run completed\", then group by outcome"],
  ["Is it getting slower?", "Chart avg(duration_ms) for \"Agent run completed\""],
  ["What does the LLM cost?", "Chart sum(llm_cost_usd), grouped by user_tier"],
  ["Why do carts fail?", "message:\"Add to cart failed\", then group by reason"],
];

export default function SentryLogsDemoPage() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  async function run(scenario: string) {
    setBusy(scenario);
    // Browser-side log; it lands in the same trace as the server logs it triggers
    Sentry.logger.info("Logs demo scenario triggered", { scenario, source: "logs_demo" });
    try {
      const res = await Sentry.startSpan({ name: `logs_demo.${scenario}`, op: "ui.action" }, () =>
        fetch("/api/sentry-logs-demo", { method: "POST", body: JSON.stringify({ scenario }) }),
      );
      const data = (await res.json()) as { runs: number; trace_id?: string };
      setStatus(
        data.trace_id
          ? `Sent. Trace id: ${data.trace_id}`
          : `Sent ${data.runs} runs, each in its own trace. Give it ~10 seconds to show up.`,
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-6 py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Sentry Logs demo</h1>
        <p className="text-muted-foreground">
          Every button fakes a shopping-agent run and sends the logs a real run would send. Open{" "}
          <span className="text-foreground font-medium">Explore → Logs</span> in Sentry to see them.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        {SCENARIOS.map((s) => (
          <div key={s.id} className="flex flex-col gap-3 rounded-lg border p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-medium">{s.title}</h2>
              <div className="flex gap-1">
                {s.levels.map((l) => (
                  <span key={l} className={`rounded px-1.5 py-0.5 font-mono text-xs ${LEVEL_COLORS[l]}`}>
                    {l}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-muted-foreground flex-1 text-sm">{s.body}</p>
            <Button variant="outline" disabled={busy !== null} onClick={() => run(s.id)}>
              {busy === s.id ? "Running…" : "Run"}
            </Button>
          </div>
        ))}
        <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4">
          <h2 className="font-medium">Traffic burst</h2>
          <p className="text-muted-foreground flex-1 text-sm">
            30 runs from different users at once: mostly successes, plus a few slow browsers, empty
            searches, failed carts and one usage limit. Run it 2–3 times so the charts have shape.
          </p>
          <Button disabled={busy !== null} onClick={() => run("burst")}>
            {busy === "burst" ? "Sending…" : "Send 30 runs"}
          </Button>
        </div>
      </section>

      {status && <p className="rounded-md border p-3 font-mono text-sm break-all">{status}</p>}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Things to try in Sentry</h2>
        <ul className="divide-y rounded-lg border">
          {TRY_IN_SENTRY.map(([q, how]) => (
            <li key={q} className="flex flex-col gap-1 p-3 sm:flex-row sm:justify-between sm:gap-4">
              <span className="font-medium">{q}</span>
              <code className="text-muted-foreground text-sm">{how}</code>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

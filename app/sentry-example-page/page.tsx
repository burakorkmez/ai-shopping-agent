"use client";

import * as Sentry from "@sentry/nextjs";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function SentryExamplePage() {
  const [status, setStatus] = useState("");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Sentry test page</h1>
      <p className="text-muted-foreground text-sm">
        Each button sends real data to the ai-shopping-agent project in Sentry. This session is
        recorded as a replay.
      </p>
      <Button
        variant="destructive"
        onClick={() => {
          throw new Error("Sentry Example Frontend Error");
        }}
      >
        Throw client error
      </Button>
      <Button
        variant="outline"
        onClick={async () => {
          const res = await fetch("/api/sentry-example-api?fail=1");
          setStatus(`API responded ${res.status} — server error sent to Sentry`);
        }}
      >
        Throw server error
      </Button>
      <Button
        variant="outline"
        onClick={async () => {
          Sentry.logger.info("Sentry example button clicked", { button: "trace_and_logs" });
          // Browser span wrapping the fetch, so the trace runs client -> API route -> custom span
          const res = await Sentry.startSpan(
            { name: "sentry_example.click", op: "ui.action" },
            () => fetch("/api/sentry-example-api"),
          );
          setStatus(`API responded ${res.status} — trace and logs sent to Sentry`);
        }}
      >
        Send trace + logs
      </Button>
      {status && <p className="text-sm">{status}</p>}
    </main>
  );
}

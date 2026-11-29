import * as Sentry from "@sentry/nextjs";

// Test route for Sentry. `?fail=1` throws a server error; otherwise it records
// a custom span and a server log, both attached to the request's trace.
export async function GET(request: Request) {
  if (new URL(request.url).searchParams.has("fail")) {
    Sentry.logger.error("Sentry example API about to throw", { route: "/api/sentry-example-api" });
    throw new Error("Sentry Example API Route Error");
  }

  const result = await Sentry.startSpan(
    { name: "sentry_example.fake_work", op: "function", attributes: { "example.delay_ms": 300 } },
    () => new Promise<string>((resolve) => setTimeout(() => resolve("done"), 300)),
  );

  Sentry.logger.info("Sentry example API completed", {
    route: "/api/sentry-example-api",
    result,
    duration_ms: 300,
  });

  return Response.json({ ok: true });
}

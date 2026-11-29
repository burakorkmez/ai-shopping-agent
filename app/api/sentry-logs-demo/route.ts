import * as Sentry from "@sentry/nextjs";

// Simulated shopping-agent runs that emit realistic Sentry logs.
// Nothing real happens here: no browser, no store, no LLM. Only the logs are real.

const { logger } = Sentry;

type Outcome = "added_to_cart" | "slow_browser" | "no_results" | "cart_failed" | "usage_limit";

const QUERIES = [
  "wireless earbuds under $100",
  "drip coffee maker",
  "kids rain boots size 12",
  "standing desk",
  "air fryer 6 quart",
  "bath towel set",
  "LEGO set for 8 year old",
];

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
const rand = (min: number, max: number) => Math.round(min + Math.random() * (max - min));
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function step<T>(name: string, ms: number, realTime: boolean, fn: () => T) {
  return Sentry.startSpan({ name, op: "agent.step", attributes: { "step.simulated_ms": ms } }, async () => {
    if (realTime) await sleep(Math.min(ms, 400)); // keep the demo snappy
    return fn();
  });
}

async function agentRun(outcome: Outcome, realTime: boolean) {
  const user = {
    user_id: `user_${rand(1000, 9999)}`,
    user_tier: outcome === "usage_limit" ? "free" : pick(["free", "pro", "pro"]),
  };
  const run = {
    conversation_id: `conv_${crypto.randomUUID().slice(0, 8)}`,
    store: "target",
    query: pick(QUERIES),
  };

  return Sentry.withScope(async (scope) => {
    // Shared attributes: every log below inherits these automatically
    scope.setAttributes({ ...user, ...run, source: "logs_demo" });

    return Sentry.startSpan({ name: "agent.run", op: "agent" }, async (span) => {
      let duration_ms = 0;

      if (outcome === "usage_limit") {
        const runs_limit = 10;
        logger.warn("Plan usage limit reached, run blocked", {
          runs_used: runs_limit,
          runs_limit,
          resets_in_days: rand(1, 20),
        });
        logger.info("Agent run completed", { outcome, steps: 0, duration_ms: 0 });
        return span.spanContext().traceId;
      }

      // 1. Start the remote browser
      const startup_ms = outcome === "slow_browser" ? rand(7000, 12000) : rand(600, 1800);
      duration_ms += startup_ms;
      const session_id = `bb_${crypto.randomUUID().slice(0, 8)}`;
      await step("browser.session.start", startup_ms, realTime, () => {
        if (startup_ms > 3000) {
          logger.warn("Browser session slow to start", {
            session_id,
            duration_ms: startup_ms,
            threshold_ms: 3000,
            region: pick(["us-east-1", "us-west-2", "eu-central-1"]),
          });
        } else {
          logger.debug(logger.fmt`Browser session ${session_id} started in ${startup_ms}ms`);
        }
      });

      // 2. Search the store
      const search_ms = rand(1500, 4000);
      duration_ms += search_ms;
      const results_count = outcome === "no_results" ? 0 : rand(8, 48);
      await step("store.search", search_ms, realTime, () => {
        logger.info(logger.fmt`Searched ${run.store} for "${run.query}" and got ${results_count} results`);
        if (results_count === 0) {
          logger.warn("Search returned no results", { search_ms, suggestion_shown: true });
        }
      });

      if (results_count === 0) {
        logger.info("Agent run completed", { outcome, steps: 2, duration_ms, results_count });
        return span.spanContext().traceId;
      }

      // 3. Compare products with the LLM
      const compare_ms = rand(2000, 6000);
      duration_ms += compare_ms;
      const products_compared = rand(3, 6);
      const llm_input_tokens = rand(3000, 9000);
      const llm_output_tokens = rand(300, 900);
      await step("agent.compare_products", compare_ms, realTime, () => {
        logger.debug("Compared products", { products_compared, llm_input_tokens, llm_output_tokens });
      });

      // 4. Add the pick to the cart
      const product_id = `tcin_${rand(10000000, 99999999)}`;
      const price_usd = rand(1500, 25000) / 100;
      const cart_ms = rand(800, 2500);
      duration_ms += cart_ms;
      const failed = outcome === "cart_failed";
      await step("store.add_to_cart", cart_ms, realTime, () => {
        if (failed) {
          const reason = pick(["out_of_stock", "button_not_found", "store_timeout"]);
          logger.error("Add to cart failed", { product_id, price_usd, reason, attempt: 3, max_attempts: 3 });
          // Logs and the error issue share a trace, so Sentry links them
          Sentry.captureException(new Error(`Add to cart failed: ${reason}`));
        }
      });

      // One wide event per run: the log you actually query and chart
      logger[failed ? "error" : "info"]("Agent run completed", {
        outcome,
        steps: 4,
        duration_ms,
        results_count,
        products_compared,
        product_id,
        price_usd,
        llm_input_tokens,
        llm_output_tokens,
        llm_cost_usd: Number(((llm_input_tokens * 3 + llm_output_tokens * 15) / 1_000_000).toFixed(4)),
      });

      return span.spanContext().traceId;
    });
  });
}

const BURST: Outcome[] = [
  ...Array<Outcome>(22).fill("added_to_cart"),
  ...Array<Outcome>(3).fill("slow_browser"),
  ...Array<Outcome>(2).fill("no_results"),
  ...Array<Outcome>(2).fill("cart_failed"),
  "usage_limit",
];

export async function POST(request: Request) {
  const { scenario } = (await request.json()) as { scenario: Outcome | "burst" };

  if (scenario === "burst") {
    // Each run gets its own trace, like 30 separate users would
    await Promise.all(BURST.map((outcome) => Sentry.startNewTrace(() => agentRun(outcome, false))));
    return Response.json({ runs: BURST.length });
  }

  if (!["added_to_cart", "slow_browser", "no_results", "cart_failed", "usage_limit"].includes(scenario)) {
    return Response.json({ error: "unknown scenario" }, { status: 400 });
  }
  const trace_id = await agentRun(scenario, true);
  return Response.json({ runs: 1, trace_id });
}

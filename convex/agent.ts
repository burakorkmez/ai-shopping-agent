"use node";

import Browserbase from "@browserbasehq/sdk";
import { browserbase, Stagehand, type StagehandBrowser } from "@browserbasehq/stagehand";
import { v } from "convex/values";
import { z } from "zod";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalAction, type ActionCtx } from "./_generated/server";

// ponytail: fixed pipeline (search → pick top 3, or add one product to the cart). Stagehand's LLM calls
// go through Browserbase Model Gateway on the Browserbase key. Add an LLM orchestrator for free-form follow-ups later.

function apiKey() {
  const key = process.env.BROWSERBASE_API_KEY;
  if (!key) throw new Error("Missing BROWSERBASE_API_KEY in the Convex environment variables.");
  return key;
}

/** The run was paused (user took control) or stopped; leave without finishing it. */
class Exit extends Error {
  constructor(readonly reason: "pause" | "stop") {
    super(reason);
  }
}
/** A failure we can explain to the user. */
class AgentError extends Error {}

// The browser window. 1024 wide is the narrowest Target still shows its desktop layout, and the
// narrower the window, the bigger the page looks in the live view panel. Smaller width = more zoom.
const VIEWPORT = { width: 1024, height: 1100 };

const SearchResults = z.object({
  products: z
    .array(
      z.object({
        title: z.string(),
        price: z.number().nullable().describe("Current price in US dollars, or null if no price is shown"),
        rating: z.number().nullable().describe("Average star rating out of 5, or null"),
        reviewCount: z.number().nullable().describe("Number of ratings, or null"),
        url: z.url().describe("Link to the product page"),
      }),
    )
    .describe("Up to 3 products that best fit the shopper's request, best first"),
  recommendation: z.string().describe("One or two sentences on why the first product is the best pick"),
});

/** One segment of a run. A hand back after a pause starts a new segment on the same browser. */
export const runSegment = internalAction({
  args: { runId: v.id("runs") },
  handler: async (ctx, { runId }) => {
    const job = await ctx.runQuery(internal.runs.job, { runId });
    if (job?.status !== "running") return;

    const segmentStart = Date.now();
    const step = async (kind: string, label: string) => {
      const next = await ctx.runMutation(internal.runs.step, { runId, kind, label });
      if (next !== "continue") throw new Exit(next);
    };

    let browser: StagehandBrowser | undefined;
    let stagehand: Stagehand | undefined;
    let outcome:
      | { status: "completed"; reply: { text: string; productIds?: Id<"products">[]; bestPickId?: Id<"products"> } }
      | { status: "failed"; error: string }
      | undefined;

    try {
      await step("browser", job.browserbaseSessionId ? "Using your open browser" : "Opening your browser");
      // Reuse the user's open browser; start a new one if it was closed or timed out.
      browser = job.browserbaseSessionId
        ? await browserbase
            .connect({ apiKey: apiKey(), sessionId: job.browserbaseSessionId })
            .catch(() => launch(ctx, runId, job.contextId))
        : await launch(ctx, runId, job.contextId);
      stagehand = await Stagehand.create({ browser });
      const page = (await browser.context.activePage()) ?? (await browser.context.newPage());
      // Also resizes browsers opened before the size changed.
      await page.setViewportSize(VIEWPORT.width, VIEWPORT.height).catch(() => {});

      if (job.product) {
        // On resume, don't click "Add to cart" twice.
        if (!job.doneKinds.includes("add")) {
          await step("open", `Opening ${job.product.title}`);
          await page.goto(job.product.url, { waitUntil: "domcontentloaded" });
          await dismissConsentDialog(stagehand);
          await step("add", "Adding it to your cart");
          const { data } = await stagehand.act("Click the 'Add to cart' button (choose shipping if asked to pick a fulfillment option)");
          if (!data.success) throw new AgentError("I couldn't find the Add to cart button on that page.");
          await new Promise((r) => setTimeout(r, 3000)); // let Target save the cart before leaving the page
        }
        // Don't trust act() alone: confirm the product is in the cart. Match the title too,
        // since products with colors or sizes land in the cart under a variant id.
        await step("verify", "Checking your cart");
        await page.goto("https://www.target.com/cart", { waitUntil: "domcontentloaded" });
        await page
          .waitForFunction(() => /order summary|subtotal|cart awaits/i.test(document.body.innerText), undefined, { timeout: 20_000 })
          .catch(() => {});
        const tcin = job.product.url.match(/A-(\d+)/)?.[1] ?? "";
        const inCart = await page.evaluate(
          ([id, title]) => (!!id && !!document.querySelector(`a[href*="/A-${id}"]`)) || document.body.innerText.toLowerCase().includes(title),
          [tcin, job.product.title.slice(0, 30).toLowerCase()],
        );
        if (!inCart) throw new AgentError("I clicked Add to cart, but the item isn't showing in your Target cart. Try again.");
        outcome = {
          status: "completed",
          reply: { text: `Added the ${job.product.title} to your Target cart. Sign in and check out in the browser whenever you're ready.` },
        };
      } else {
        const query = job.query;
        await step("search", `Searching Target for “${query.length > 50 ? `${query.slice(0, 47)}…` : query}”`);
        await page.goto(`https://www.target.com/s?searchTerm=${encodeURIComponent(query)}`, { waitUntil: "domcontentloaded" });
        // Product links (/A-<id>) are the stable signal that results rendered. Target's
        // "currently unavailable" page comes and goes, so reload once before giving up.
        const resultsLoaded = () => page.waitForSelector('a[href*="/A-"]', { timeout: 15_000 }).catch(() => false);
        if (!(await resultsLoaded())) {
          await page.reload({ waitUntil: "domcontentloaded" });
          if (!(await resultsLoaded())) {
            const unavailable = await page.evaluate(() => /currently unavailable/i.test(document.body.innerText));
            throw new AgentError(
              unavailable
                ? "Target showed “This page is currently unavailable”. That usually clears up, so try again in a minute."
                : "Target didn't show any results. Try different words.",
            );
          }
        }
        // Results and images lazy-load as you scroll.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 700) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 200));
          }
          window.scrollTo(0, 0);
        });

        await step("extract", "Reading the results");
        const { data } = await stagehand.extract(
          `These are Target search results. Pick up to 3 products that best fit this request: "${query}". Skip sponsored and unrelated items.`,
          SearchResults,
        );
        const found = data.products.filter((p) => p.price !== null).slice(0, 3);
        if (found.length === 0) throw new AgentError("I couldn't find products that match. Try different words.");
        // extract() reads text, not <img src>, so take thumbnails from the page by product id.
        const images: Record<string, string> = await page.evaluate(() =>
          Object.fromEntries(
            [...document.querySelectorAll<HTMLAnchorElement>('a[href*="/A-"]')].flatMap((a) => {
              const id = a.href.match(/\/A-(\d+)/)?.[1];
              const src = a.querySelector("img")?.currentSrc || a.querySelector("img")?.src;
              return id && src && !src.startsWith("data:") ? [[id, src]] : [];
            }),
          ),
        );

        const productIds = await ctx.runMutation(internal.runs.saveProducts, {
          runId,
          products: found.map((p) => {
            const id = p.url.match(/A-(\d+)/)?.[1] ?? p.url;
            return {
              retailerProductId: id,
              title: p.title,
              price: p.price!,
              imageUrl: images[id] ?? "",
              url: p.url,
              rating: p.rating ?? undefined,
              reviewCount: p.reviewCount ?? undefined,
            };
          }),
        });
        outcome = { status: "completed", reply: { text: data.recommendation, productIds, bestPickId: productIds[0] } };
      }
    } catch (error) {
      if (!(error instanceof Exit)) {
        console.error(`Run ${runId} failed`, error);
        outcome = {
          status: "failed",
          error: error instanceof AgentError ? error.message : "Something went wrong in the browser. Try again.",
        };
      }
    }

    const metrics = await stagehand?.metrics().catch(() => undefined);
    await stagehand?.close().catch(() => {});
    // The browser stays open (keepAlive) for the user until they close it.
    await browser?.disconnect().catch(() => {});

    await ctx.runMutation(internal.runs.finish, {
      runId,
      ...outcome,
      usage: {
        tokensIn: metrics?.totalPromptTokens ?? 0,
        tokensOut: metrics?.totalCompletionTokens ?? 0,
        browserSeconds: Math.round((Date.now() - segmentStart) / 1000),
      },
    });
  },
});

/** A new keepAlive session on the user's Context, so the cart (and any sign-in) carries over between runs. */
async function launch(ctx: ActionCtx, runId: Id<"runs">, contextId: string | undefined) {
  const bb = new Browserbase({ apiKey: apiKey() });
  const context = contextId ?? (await bb.contexts.create()).id;
  const browser = await browserbase.launch({
    apiKey: apiKey(),
    keepAlive: true, // stays open after this action ends, until the user closes it
    api_timeout: 60 * 60, // seconds; backstop for a forgotten browser (Browserbase bills by the minute)
    // Users may type passwords into the live view, so sessions aren't recorded or logged.
    browserSettings: {
      context: { id: context, persist: true },
      viewport: VIEWPORT,
      blockAds: true,
      recordSession: false,
      logSession: false,
    },
    userMetadata: { runId },
  });
  const { debuggerFullscreenUrl } = await bb.sessions.debug(browser.sessionId!);
  await ctx.runMutation(internal.runs.attachBrowser, {
    runId,
    sessionId: browser.sessionId!,
    liveViewUrl: `${debuggerFullscreenUrl}&navbar=false`,
    contextId: context,
  });
  return browser;
}

/** Target shows a "Health Data Consent" dialog on fresh sessions that blocks clicks until it's dismissed. */
async function dismissConsentDialog(stagehand: Stagehand) {
  const { data: actions } = await stagehand.observe("the Continue shopping button on a consent dialog");
  if (actions[0]) await stagehand.act(actions[0]);
}

/** Ends a Browserbase session. Safe to call on one that already ended. */
export const release = internalAction({
  args: { sessionId: v.string() },
  handler: async (_ctx, { sessionId }) => {
    await new Browserbase({ apiKey: apiKey() }).sessions
      .update(sessionId, { status: "REQUEST_RELEASE" })
      .catch((error) => console.warn(`Release of ${sessionId} skipped`, error?.message));
  },
});

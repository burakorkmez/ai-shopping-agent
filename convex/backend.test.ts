/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { addMonths, billingPeriod } from "./lib";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

// Scheduled functions (the agent, the watchdog) only run when a test advances timers.
beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function setup() {
  const t = convexTest(schema, modules);
  const sarah = t.withIdentity({ subject: "user_sarah" });
  const lee = t.withIdentity({ subject: "user_lee" });

  const latestRun = (conversationId: Id<"conversations">) =>
    t.run(async (ctx) =>
      (await ctx.db.query("runs").withIndex("by_conversation", (q) => q.eq("conversationId", conversationId)).order("desc").first())!,
    );

  const addProduct = (conversationId: Id<"conversations">, runId: Id<"runs">) =>
    t.run((ctx) =>
      ctx.db.insert("products", {
        conversationId,
        runId,
        retailer: "target",
        retailerProductId: "123",
        title: "Nova ANC",
        price: 129.99,
        currency: "USD",
        imageUrl: "https://target.scene7.com/x.jpg",
        url: "https://www.target.com/p/x",
      }),
    );

  /** Sends a message, lets the "agent" take `steps` steps, then ends the run. Returns whether it counted. */
  let conversationId: Id<"conversations"> | undefined;
  async function play(end: "completed" | "failed" | "cancelled", { steps = 0, product = false } = {}) {
    conversationId = await sarah.mutation(api.conversations.send, { conversationId, text: "wireless headphones" });
    const run = await latestRun(conversationId);
    for (let i = 0; i < steps; i++) await t.mutation(internal.runs.step, { runId: run._id, kind: "search", label: "Searching" });
    if (product) await addProduct(conversationId, run._id);
    if (end === "cancelled") await sarah.mutation(api.runs.stop, { runId: run._id });
    else await t.mutation(internal.runs.finish, { runId: run._id, status: end });
    return (await latestRun(conversationId)).countsTowardQuota;
  }

  return { t, sarah, lee, latestRun, addProduct, play, conversation: () => conversationId! };
}

test("quota: only runs that browsed count, and failures without results are refunded", async () => {
  const { sarah, play } = setup();
  expect(await play("completed", { steps: 2 })).toBe(true);
  expect(await play("completed")).toBe(false); // chat-only turn
  expect(await play("failed", { steps: 3 })).toBe(false); // refunded
  expect(await play("failed", { steps: 1, product: true })).toBe(true); // useful result before failing
  expect(await play("cancelled", { steps: 1 })).toBe(true);
  expect(await play("cancelled")).toBe(false); // stopped before browsing
  expect(await sarah.query(api.users.me, {})).toMatchObject({ plan: "free", used: 3, limit: 10 });
});

test("quota: sending is blocked once the runs are used, and nothing is written", async () => {
  const { t, sarah, play, conversation } = setup();
  for (let i = 0; i < 10; i++) await play("completed", { steps: 1 });
  await expect(sarah.mutation(api.conversations.send, { conversationId: conversation(), text: "one more" })).rejects.toThrow(
    /all 10 runs/,
  );
  expect(await t.run((ctx) => ctx.db.query("messages").collect())).toHaveLength(20);
});

test("one active run per user; a new message replaces a run waiting on the user", async () => {
  const { t, sarah, latestRun } = setup();
  const first = await sarah.mutation(api.conversations.send, { text: "headphones" });
  await expect(sarah.mutation(api.conversations.send, { text: "toaster" })).rejects.toThrow(/already working/);

  await t.mutation(internal.runs.requestHelp, { runId: (await latestRun(first))._id, message: "Please sign in" });
  await sarah.mutation(api.conversations.send, { conversationId: first, text: "never mind, find a toaster" });
  const runs = await t.run((ctx) => ctx.db.query("runs").collect());
  expect(runs.map((r) => r.status)).toEqual(["cancelled", "running"]);
});

test("ownership: other users can't see or control your conversation", async () => {
  const { sarah, lee, latestRun } = setup();
  const c = await sarah.mutation(api.conversations.send, { text: "headphones" });
  const { _id: runId } = await latestRun(c);

  expect(await lee.query(api.conversations.get, { conversationId: c })).toBeNull();
  expect(await lee.query(api.conversations.list, {})).toEqual([]);
  await expect(lee.mutation(api.runs.stop, { runId })).rejects.toThrow(/not found/);
  await expect(lee.mutation(api.conversations.send, { conversationId: c, text: "hi" })).rejects.toThrow(/not found/);
  await expect(lee.mutation(api.conversations.remove, { conversationId: c })).rejects.toThrow(/not found/);

  const chat = await sarah.query(api.conversations.get, { conversationId: c });
  expect(chat?.messages.map((m) => m.role)).toEqual(["user", "assistant"]);
  expect(await sarah.query(api.conversations.get, { conversationId: "not-an-id" })).toBeNull();
});

test("takeover: the agent pauses at its next step, hand back resumes, help requests wait for the user", async () => {
  const { t, sarah, latestRun } = setup();
  const c = await sarah.mutation(api.conversations.send, { text: "headphones" });
  const { _id: runId } = await latestRun(c);
  const browser = async () => (await sarah.query(api.conversations.get, { conversationId: c }))!.browser;

  expect(await browser()).toBe("agent");
  await sarah.mutation(api.runs.takeControl, { runId });
  expect(await browser()).toBe("user");
  expect(await t.mutation(internal.runs.step, { runId, kind: "search", label: "Searching" })).toBe("pause");
  expect((await latestRun(c)).status).toBe("paused_for_user");

  await sarah.mutation(api.runs.handBack, { runId });
  expect(await browser()).toBe("agent");
  expect(await t.mutation(internal.runs.step, { runId, kind: "search", label: "Searching" })).toBe("continue");

  await t.mutation(internal.runs.requestHelp, { runId, message: "Please sign in to Target" });
  expect(await browser()).toBe("waiting");
  await sarah.mutation(api.runs.takeControl, { runId });
  expect(await browser()).toBe("user");
});

test("watchdog fails a run whose action died, without counting it", async () => {
  const { t, sarah, latestRun } = setup();
  const c = await sarah.mutation(api.conversations.send, { text: "headphones" });
  const run = await latestRun(c);
  await t.mutation(internal.runs.step, { runId: run._id, kind: "search", label: "Searching" });

  await t.mutation(internal.runs.expire, { runId: run._id, segmentStartedAt: run.segmentStartedAt - 1 }); // an older segment
  expect((await latestRun(c)).status).toBe("running");
  await t.mutation(internal.runs.expire, { runId: run._id, segmentStartedAt: run.segmentStartedAt });
  expect(await latestRun(c)).toMatchObject({ status: "failed", countsTowardQuota: false });
});

test("deleting a conversation, then the account, leaves nothing behind", async () => {
  const { t, sarah, latestRun, addProduct } = setup();
  const c1 = await sarah.mutation(api.conversations.send, { text: "headphones" });
  const run1 = await latestRun(c1);
  await t.mutation(internal.runs.step, { runId: run1._id, kind: "search", label: "Searching" });
  await addProduct(c1, run1._id);
  await t.mutation(internal.runs.finish, { runId: run1._id, status: "completed" });
  const c2 = await sarah.mutation(api.conversations.send, { text: "toaster" });

  await sarah.mutation(api.conversations.remove, { conversationId: c1 });
  const count = () =>
    t.run(async (ctx) => {
      const tables = ["users", "conversations", "messages", "runs", "runSteps", "products"] as const;
      return Object.fromEntries(await Promise.all(tables.map(async (n) => [n, (await ctx.db.query(n).collect()).length])));
    });
  expect(await count()).toEqual({ users: 1, conversations: 1, messages: 2, runs: 1, runSteps: 0, products: 0 });
  expect((await sarah.query(api.conversations.list, {})).map((c) => c._id)).toEqual([c2]);

  await t.mutation(internal.users.deleteAccount, { clerkId: "user_sarah" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(await count()).toEqual({ users: 0, conversations: 0, messages: 0, runs: 0, runSteps: 0, products: 0 });
});

test("stripe sync: the plan follows the latest subscription, and repeats are harmless", async () => {
  const { t, sarah } = setup();
  const { _id: userId } = await sarah.mutation(internal.users.ensureForBilling, {});
  await t.mutation(internal.users.setStripeCustomer, { userId, customerId: "cus_1" });
  const start = Date.now();
  const sub = { id: "sub_1", status: "active", currentPeriodStart: start, currentPeriodEnd: addMonths(start, 12) }; // yearly

  await t.mutation(internal.users.syncSubscription, { customerId: "cus_1", subscription: sub });
  await t.mutation(internal.users.syncSubscription, { customerId: "cus_1", subscription: sub }); // webhook retry
  // 200 runs a month even on a yearly plan.
  expect(await sarah.query(api.users.me, {})).toEqual({ plan: "pro", used: 0, limit: 200, resetsAt: addMonths(start, 1) });

  await t.mutation(internal.users.syncSubscription, { customerId: "cus_1", subscription: { ...sub, status: "canceled" } });
  expect(await sarah.query(api.users.me, {})).toMatchObject({ plan: "free", limit: 10 });
});

test("free periods restart monthly from signup, clamped to short months", () => {
  const signup = Date.UTC(2026, 0, 31, 12); // Jan 31
  expect(addMonths(signup, 1)).toBe(Date.UTC(2026, 1, 28, 12));
  expect(addMonths(signup, 2)).toBe(Date.UTC(2026, 2, 31, 12));
  const user = { _creationTime: signup, plan: "free" as const };
  expect(billingPeriod(user, Date.UTC(2026, 2, 15))).toEqual({ start: Date.UTC(2026, 1, 28, 12), end: Date.UTC(2026, 2, 31, 12) });
  expect(billingPeriod(user, Date.UTC(2026, 0, 31, 13))).toEqual({ start: signup, end: Date.UTC(2026, 1, 28, 12) });
});

test("the browser stays open after a run until the user closes it", async () => {
  const { t, sarah, latestRun } = setup();
  const c = await sarah.mutation(api.conversations.send, { text: "headphones" });
  const run = await latestRun(c);
  await t.mutation(internal.runs.attachBrowser, { runId: run._id, sessionId: "bb_1", liveViewUrl: "https://live/1", contextId: "ctx_1" });
  const chat = async () => (await sarah.query(api.conversations.get, { conversationId: c }))!;

  expect(await chat()).toMatchObject({ browser: "agent", liveViewUrl: "https://live/1" });
  await t.mutation(internal.runs.finish, { runId: run._id, status: "completed", reply: { text: "Done" } });
  expect(await chat()).toMatchObject({ browser: "idle", liveViewUrl: "https://live/1" }); // still open

  await sarah.mutation(api.runs.closeBrowser, {});
  const closed = await chat();
  expect(closed.browser).toBe("asleep");
  expect(closed.liveViewUrl).toBeUndefined();
  const scheduled = await t.run((ctx) => ctx.db.system.query("_scheduled_functions").collect());
  expect(scheduled.some((f) => f.name.includes("release") && f.args[0].sessionId === "bb_1")).toBe(true);
});

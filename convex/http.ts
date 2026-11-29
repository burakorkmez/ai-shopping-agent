import { verifyWebhook } from "@clerk/backend/webhooks";
import { httpRouter } from "convex/server";
import { internal } from "./_generated/api";
import { httpAction } from "./_generated/server";

const http = httpRouter();

http.route({
  path: "/stripe/webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const signature = request.headers.get("stripe-signature");
    if (!signature) return new Response("Missing signature", { status: 400 });
    try {
      await ctx.runAction(internal.stripe.fulfill, { payload: await request.text(), signature });
      return new Response(null, { status: 200 });
    } catch (error) {
      console.error("Stripe webhook failed", error);
      return new Response("Webhook error", { status: 400 });
    }
  }),
});

// Only user.deleted is handled; users are created on their first message.
http.route({
  path: "/clerk/webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    let event;
    try {
      event = await verifyWebhook(request); // reads CLERK_WEBHOOK_SIGNING_SECRET
    } catch (error) {
      console.error("Clerk webhook verification failed", error);
      return new Response("Invalid signature", { status: 400 });
    }
    if (event.type === "user.deleted" && event.data.id) {
      await ctx.runMutation(internal.users.deleteAccount, { clerkId: event.data.id });
    }
    return new Response(null, { status: 200 });
  }),
});

export default http;

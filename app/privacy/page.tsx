import type { Metadata } from "next";
import { LegalPage } from "@/components/landing/legal-page";

export const metadata: Metadata = { title: "Privacy — Aisle" };

// Bracketed values are placeholders to confirm before launch. Every practice here matches the code:
// stored data in convex/schema.ts, browser in convex/agent.ts, deletion in convex/users.ts,
// telemetry in instrumentation-client.ts. Update this page when any of those change.
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="November 30, 2026"
      sections={[
        {
          heading: "1. About this policy",
          body: "This policy explains what personal information [Company legal name] (“Aisle”, “we”, “us”) collects when you use the Aisle website and app, how we use and share it, and the choices you have. Questions: [privacy contact email].",
        },
        {
          heading: "2. Information we collect",
          body: [
            "Account information. You sign in through our authentication provider, Clerk, which holds your name, email address, profile photo and sign-in details. We store your email address and your Clerk user ID with your Aisle account.",
            "Your requests and results. We store the messages you send, conversation titles, the agent’s replies, the products it found (name, price, rating, image and link, as shown on Target when it was read), which products you asked it to add to your cart, and the agent’s activity steps.",
            "Usage and billing records. We record your plan and each agent run: when it started and ended, its status, the number of steps, AI usage, browser time and any error. If you subscribe, we store your Stripe customer and subscription IDs, subscription status and billing period dates. Card details are entered on Stripe’s checkout page, and we never receive them.",
            "Your Target browser profile. The agent shops in a cloud browser run by Browserbase. Its profile keeps Target’s cookies and site data, including your cart and, if you sign in to Target, your Target sign-in session. You type any Target sign-in details directly into that browser, and we don’t store your Target password. We configure the cloud browser so its sessions are not recorded or logged.",
            "Diagnostics. When you use the Aisle app, our error-monitoring provider, Sentry, collects error reports, performance data and session replays, described in section 3.",
          ],
        },
        {
          heading: "3. Session replay",
          body: [
            "For about 10% of visits, and for every visit where an error occurs, Sentry records a replay of what you see and do in the Aisle app. That includes the pages, clicks, the text on screen and the text you type (except password fields). A replay can therefore include your messages, the agent’s results and your account name and email.",
            "We use replays only to find and fix problems. The live view of the cloud browser comes from a different site, so its contents are not part of the replay.",
          ],
        },
        {
          heading: "4. How we use your information",
          body: [
            "We use your information to run the Service. That means signing you in, running your requests in the cloud browser, showing your conversations and results, enforcing plan limits, handling billing and subscriptions, keeping the Service secure, and diagnosing and fixing errors.",
            "We don’t sell your personal information, and we don’t use it for advertising. Aisle uses no advertising or third-party analytics trackers.",
          ],
        },
        {
          heading: "5. Who we share it with",
          body: [
            "We share information only with the service providers that run Aisle, and only what each one needs:",
            "Clerk: sign-in and account management. Convex: the database that stores your account, conversations and run history, hosted in the EU (Ireland). Stripe: payments and subscriptions; it receives your email address and your Aisle account ID. Sentry: error reports, performance data and session replays, stored in Sentry’s EU (Germany) region. Vercel: hosts the website.",
            "Browserbase runs the cloud browser and provides the AI models the agent uses, through its model gateway [and its model provider, (name)]. To find and pick products, the AI receives your request and the content of the Target pages the agent reads. If you’re signed in to Target, that can include information Target shows on those pages.",
            "Target receives what any shopper’s browser sends to Target.com. That includes your request text, which the agent enters as a Target search, the items added to your cart, and anything you type into the live browser. Target’s own privacy policy covers how Target uses it.",
            "We may also disclose information if the law requires it, to protect rights and safety, or as part of a merger, acquisition or sale of assets, in which case this policy continues to apply to it.",
          ],
        },
        {
          heading: "6. Cookies and browser storage",
          body: "Clerk sets cookies in your browser that keep you signed in. They are needed for the Service to work. Sentry stores a session identifier in your browser’s storage for session replay. We don’t use advertising or cross-site tracking cookies. Target’s cookies live in the cloud browser, not on your device.",
        },
        {
          heading: "7. How long we keep it",
          body: [
            "We keep your conversations, results and run history until you delete the conversation or your account. Your cloud browser closes when you close it or after about an hour. Your Target browser profile is kept between sessions so your cart and sign-in carry over.",
            "When you delete your account, we delete your Aisle account, conversations, results and run history, cancel any subscription and close your browser. Some information remains afterward:",
            "Stripe keeps billing and payment records, [which we retain as required for tax and accounting]. Sentry keeps diagnostic data for [90 days]. Your saved Target browser profile at Browserbase is [not yet deleted automatically; email us and we will delete it].",
          ],
        },
        {
          heading: "8. Your choices and controls",
          body: [
            "In the app you can delete any conversation, and close your cloud browser at any time. Under Settings, “Manage account” lets you update your name, email and photo. Pro subscribers can view invoices and cancel through Stripe’s billing portal, also in Settings. You can also delete your account in Settings.",
            "To ask for a copy of your information, have it corrected, or make another privacy request, email [privacy contact email]. [Depending on where you live, you may have additional rights, such as to access, correct, delete or port your data, or to object to processing. We will respond within the time the law requires.]",
          ],
        },
        {
          heading: "9. Security",
          body: [
            "You sign in through Clerk, and every request to our backend is authenticated and limited to your own account’s data. Payment and account webhooks are signature-verified. The link to your live browser is sent only to you. Your cloud browser sessions are not recorded or logged.",
            "No system is completely secure. Keep your sign-in details safe and don’t share your live-browser link.",
          ],
        },
        {
          heading: "10. Children",
          body: "Aisle is not for anyone under [18]. We don’t knowingly collect information from children. If you believe a child has given us information, contact us and we’ll delete it.",
        },
        {
          heading: "11. Where your information is processed",
          body: "Your account, conversations and diagnostics are stored in the European Union (Convex in Ireland, Sentry in Germany). Other service providers, including Clerk, Stripe, Browserbase and Vercel, may process information in the United States. [If you’re outside those regions, your information is transferred there under appropriate safeguards, such as Standard Contractual Clauses.]",
        },
        {
          heading: "12. Changes to this policy",
          body: "We may update this policy. We’ll post the new version here and change the “Last updated” date. If a change materially affects how we use your information, we’ll notify you [by email or in the app] before it takes effect.",
        },
        {
          heading: "13. Contact",
          body: "[Company legal name], [registered address]. Privacy questions and requests: [privacy contact email].",
        },
      ]}
    />
  );
}

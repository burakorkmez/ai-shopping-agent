import type { Metadata } from "next";
import { LegalPage } from "@/components/landing/legal-page";

export const metadata: Metadata = { title: "Terms — Aisle" };

// Bracketed values are placeholders to confirm before launch. Every product claim here matches the
// code: limits in convex/lib.ts, billing in convex/stripe.ts + convex/users.ts, agent in convex/agent.ts.
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      updated="November 30, 2026"
      sections={[
        {
          heading: "1. Agreeing to these terms",
          body: [
            "These Terms of Service (“Terms”) are an agreement between you and [Company legal name] (“Aisle”, “we”, “us”). They cover your use of the Aisle website and app (the “Service”).",
            "By creating an account or using the Service, you agree to these Terms. If you don’t agree, don’t use the Service.",
          ],
        },
        {
          heading: "2. Who can use Aisle",
          body: "You must be at least [18] years old and able to enter into a binding contract. Aisle currently works only with the U.S. Target.com store and shows prices in U.S. dollars, and is offered for personal, non-commercial shopping.",
        },
        {
          heading: "3. What the Service does",
          body: [
            "Aisle gives you an AI agent that uses Target.com for you in a cloud browser. When you send a request, the agent searches Target and returns up to three products with a short recommendation. When you ask, it adds a product you picked to your Target cart.",
            "The agent never checks out, places an order or pays for anything. Every purchase is one you complete yourself.",
            "You can watch the browser live, take control at any time, and hand control back to the agent. The agent may pause and ask you for help, for example to sign in or complete a verification check. Your browser stays open between requests until you close it or it times out after about an hour.",
            "We may change, add or remove features over time.",
          ],
        },
        {
          heading: "4. Your account",
          body: "You sign in through our authentication provider, Clerk. Keep your sign-in details secure and accurate. You are responsible for everything that happens under your account. Tell us at [contact email] if you think someone else has accessed it.",
        },
        {
          heading: "5. Target and your purchases",
          body: [
            "Aisle is not affiliated with, endorsed by or sponsored by Target. Your use of Target.com, including through the agent, is also governed by Target’s own terms and policies.",
            "If you sign in to Target, you type your details directly into the live browser. We don’t see or store your Target password. Your Target session and cart are kept in a private browser profile linked to your Aisle account, so they carry over between requests.",
            "Any purchase is between you and Target. We don’t sell products and aren’t responsible for orders, prices, availability, shipping, returns or refunds from Target. Review your cart and order on Target before you pay.",
          ],
        },
        {
          heading: "6. AI output can be wrong",
          body: [
            "The agent uses AI models to read store pages, choose products and write recommendations. Its output may be inaccurate, incomplete or out of date. It may pick the wrong item, misread a price or rating, or fail to finish a task.",
            "Prices and details reflect what the store showed when the agent read the page, and they can change afterward. Recommendations are suggestions, not professional advice. Check the product, price and cart on Target yourself before buying.",
          ],
        },
        {
          heading: "7. Plans, usage limits and billing",
          body: [
            "Free plan: 10 agent runs per monthly period, counted from the day you signed up. Pro plan: 200 agent runs per monthly period, including on yearly billing. Current prices are listed on our pricing page. Unused runs don’t carry over.",
            "A run is one request that sends your agent to work. A run counts toward your limit only if the agent actually used the browser. A run that fails doesn’t count unless it had already returned products. A run you stop after the agent has started browsing does count.",
            "To keep the Service reliable, you can have one active run at a time and start up to 20 runs per hour. Messages are limited to 2,000 characters.",
            "Pro is a subscription billed monthly or yearly in advance through our payment processor, Stripe. It renews automatically until you cancel. You can cancel from Settings at any time, and you keep Pro until the end of the period you’ve paid for. If a payment fails, Stripe may retry it; if the subscription ends, your account moves to the Free plan.",
            "[Fees are non-refundable except where required by law.] [Prices do not include applicable taxes, which are added where required.] We’ll tell you about price changes at least [30] days before they apply to your next renewal.",
          ],
        },
        {
          heading: "8. Your content",
          body: [
            "Your content is the messages you send and the conversations you have with the agent. You keep ownership of it.",
            "You give us a license to store, process and transmit your content only as needed to provide the Service. That includes sending it to the service providers that power the agent, such as our cloud-browser and AI model providers.",
            "You can rename or delete conversations at any time. You’re responsible for your content and must have the right to share it.",
          ],
        },
        {
          heading: "9. Acceptable use",
          body: [
            "Don’t use the Service to break the law, to break Target’s terms, or to harm Target or other shoppers. For example, don’t try to overload stores, get around their security or bot protections, or bulk-buy or resell products.",
            "Don’t try to get around Aisle’s usage limits, including by opening multiple accounts. Don’t interfere with, scrape, reverse engineer or probe the Service. Don’t access another person’s account or share your live-browser link, which gives control of your browser.",
          ],
        },
        {
          heading: "10. Third-party services",
          body: "The Service relies on other companies: Clerk (sign-in), Stripe (payments), Browserbase (cloud browser and AI model access), Convex (data storage), Sentry (error monitoring) and Target (the store). Where you deal with one directly, such as paying through Stripe Checkout or shopping on Target, its own terms apply. We aren’t responsible for their services or how available they are.",
        },
        {
          heading: "11. Our intellectual property",
          body: "Aisle’s software, design, name and logo belong to us or our licensors. We give you a personal, non-transferable, revocable license to use the Service under these Terms. If you send us feedback, we may use it without owing you anything.",
        },
        {
          heading: "12. Deleting your account, suspension and termination",
          body: [
            "You can delete your account from Settings at any time. Deleting it immediately cancels any Pro subscription [without a prorated refund], closes your open browser, and deletes your account and conversations, as described in our Privacy Policy.",
            "We may suspend or close your account if you break these Terms, if we must do so by law, or to protect the Service, Target or other users. Where reasonable, we’ll tell you first. We may also stop offering the Service. If we do and you have a paid plan, we’ll give you [a prorated refund for the unused period].",
          ],
        },
        {
          heading: "13. Disclaimer of warranties",
          body: "The Service is provided “as is” and “as available”. To the fullest extent the law allows, we make no warranties of any kind, express or implied. That includes warranties of merchantability, fitness for a particular purpose and non-infringement. We don’t guarantee that the Service, the agent’s output or any store will be accurate, available or error-free.",
        },
        {
          heading: "14. Limitation of liability",
          body: [
            "To the fullest extent the law allows, we aren’t liable for indirect, incidental, special, consequential or punitive damages, or for lost profits, data or goodwill. This includes losses from purchases you make or from errors in the agent’s output.",
            "Our total liability for any claim relating to the Service is limited to the greater of what you paid us in the 12 months before the claim or [US$50]. Some places don’t allow these limits, so they may not apply to you.",
          ],
        },
        {
          heading: "15. Indemnification",
          body: "You agree to defend and indemnify us against claims, losses and costs, including reasonable legal fees, that arise from your misuse of the Service, your content, or your breach of these Terms or of Target’s terms.",
        },
        {
          heading: "16. Changes to these terms",
          body: "We may update these Terms. We’ll post the new version here and change the “Last updated” date. For material changes, we’ll give you notice [by email or in the app] before they take effect. If you keep using the Service after changes take effect, you accept them.",
        },
        {
          heading: "17. Governing law and disputes",
          body: "These Terms are governed by the laws of [State/Country], without regard to conflict-of-law rules. Any dispute will be resolved exclusively in the courts located in [County, State], and you and we consent to their jurisdiction. [Replace this section if you choose arbitration.]",
        },
        {
          heading: "18. Contact",
          body: "Questions about these Terms: [contact email]. [Company legal name], [registered address].",
        },
      ]}
    />
  );
}

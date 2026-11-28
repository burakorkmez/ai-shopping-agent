// Fake data for building the UI before Convex is wired up.
// Shapes loosely follow the data model in PLAN.md (conversations, messages, runs, runSteps, products).
import type { StaticImageData } from "next/image";
import headphonesBlack from "@/public/images/headphones-black.png";
import headphonesSilver from "@/public/images/headphones-silver.png";
import headphonesSage from "@/public/images/headphones-sage.png";

export type Product = {
  id: string;
  title: string;
  price: number;
  rating: number;
  reviewCount: number;
  image: StaticImageData;
  url: string;
  specs: { battery: string; noiseCancelling: string; weight: string };
  capturedAt: string;
};

export type RunStep = { label: string; status: "done" | "active" | "error" };

export type CartItem = { productId: string; quantity: number };

export type Message =
  | { id: string; role: "user"; text: string }
  | {
      id: string;
      role: "assistant";
      text?: string;
      steps?: RunStep[];
      /** How long the run took, e.g. "48s". Missing while the run is in progress. */
      duration?: string;
      productIds?: string[];
      bestPickId?: string;
      comparisonIds?: string[];
      cart?: CartItem[];
      notice?: { kind: "help" | "error"; text: string };
    };

export type ConversationStatus = "idle" | "running" | "paused" | "failed";

/** asleep: no live session · agent: agent is driving · waiting: agent needs the user · user: user is in control */
export type BrowserState = "asleep" | "agent" | "waiting" | "user";

export type Conversation = {
  id: string;
  title: string;
  group: "Today" | "Yesterday" | "Previous 7 days";
  status: ConversationStatus;
  browser: { state: BrowserState; url: string; activity?: string; page: "results" | "sign-in" | "blank" };
  messages: Message[];
};

export const products: Record<string, Product> = {
  nova: {
    id: "nova",
    title: "Nova ANC Over-Ear Headphones",
    price: 129.99,
    rating: 4.6,
    reviewCount: 2140,
    image: headphonesBlack,
    url: "https://www.target.com/p/nova-anc-over-ear",
    specs: { battery: "40 hours", noiseCancelling: "Adaptive ANC", weight: "254 g" },
    capturedAt: "2:14 PM",
  },
  lumen: {
    id: "lumen",
    title: "Lumen Studio Wireless Headphones",
    price: 119,
    rating: 4.4,
    reviewCount: 986,
    image: headphonesSilver,
    url: "https://www.target.com/p/lumen-studio-wireless",
    specs: { battery: "30 hours", noiseCancelling: "Standard ANC", weight: "268 g" },
    capturedAt: "2:14 PM",
  },
  sage: {
    id: "sage",
    title: "Sage Comfort 45 Headphones",
    price: 99.99,
    rating: 4.5,
    reviewCount: 1312,
    image: headphonesSage,
    url: "https://www.target.com/p/sage-comfort-45",
    specs: { battery: "24 hours", noiseCancelling: "Passive only", weight: "238 g" },
    capturedAt: "2:14 PM",
  },
};

export const conversations: Conversation[] = [
  {
    id: "wireless-headphones",
    title: "Wireless headphones under $150",
    group: "Today",
    status: "idle",
    browser: { state: "asleep", url: "target.com/cart", page: "results" },
    messages: [
      { id: "m1", role: "user", text: "Find me good wireless headphones under $150." },
      {
        id: "m2",
        role: "assistant",
        duration: "52s",
        steps: [
          { label: "Opened target.com", status: "done" },
          { label: "Searched “wireless headphones”", status: "done" },
          { label: "Filtered to under $150, 4 stars and up", status: "done" },
          { label: "Read 12 listings and 340 reviews", status: "done" },
        ],
        text: "Here are my top 3. The Nova ANC is the best overall: the strongest noise cancelling and a 40-hour battery, still $20 under your budget.",
        productIds: ["nova", "lumen", "sage"],
        bestPickId: "nova",
      },
      { id: "m3", role: "user", text: "Compare the Nova and the Sage." },
      {
        id: "m4",
        role: "assistant",
        duration: "31s",
        steps: [
          { label: "Opened the Nova ANC product page", status: "done" },
          { label: "Opened the Sage Comfort 45 product page", status: "done" },
          { label: "Read specs and recent reviews", status: "done" },
        ],
        text: "The Nova is better for commutes and flights thanks to active noise cancelling. The Sage is $30 cheaper and lighter, a good pick if you mostly listen at home.",
        comparisonIds: ["nova", "sage"],
      },
      { id: "m5", role: "user", text: "Add the Nova to my cart." },
      {
        id: "m6",
        role: "assistant",
        duration: "12s",
        steps: [
          { label: "Opened the Nova ANC product page", status: "done" },
          { label: "Added 1 item to your cart", status: "done" },
        ],
        text: "Done. The Nova ANC is in your Target cart. When you’re ready, go to checkout and finish the purchase yourself in the live browser.",
        cart: [{ productId: "nova", quantity: 1 }],
      },
    ],
  },
  {
    id: "noise-cancelling-earbuds",
    title: "Noise cancelling earbuds",
    group: "Today",
    status: "running",
    browser: {
      state: "agent",
      url: "target.com/s?searchTerm=noise+cancelling+earbuds",
      activity: "Reading 18 listings…",
      page: "results",
    },
    messages: [
      { id: "m1", role: "user", text: "Find noise cancelling earbuds under $80 with good battery life." },
      {
        id: "m2",
        role: "assistant",
        steps: [
          { label: "Opened target.com", status: "done" },
          { label: "Searched “noise cancelling earbuds”", status: "done" },
          { label: "Reading 18 listings…", status: "active" },
        ],
      },
    ],
  },
  {
    id: "check-my-cart",
    title: "Check my saved cart",
    group: "Today",
    status: "paused",
    browser: { state: "waiting", url: "target.com/login", page: "sign-in" },
    messages: [
      { id: "m1", role: "user", text: "Sign me in to Target and check what’s in my saved cart." },
      {
        id: "m2",
        role: "assistant",
        steps: [
          { label: "Opened target.com", status: "done" },
          { label: "Opened the sign-in page", status: "done" },
        ],
        notice: {
          kind: "help",
          text: "I need you to sign in. Take control of the browser, sign in to your Target account, then hand it back and I’ll check your cart.",
        },
      },
    ],
  },
  {
    id: "toaster",
    title: "4-slice toaster under $60",
    group: "Yesterday",
    status: "failed",
    browser: { state: "asleep", url: "target.com", page: "blank" },
    messages: [
      { id: "m1", role: "user", text: "Find a 4-slice toaster under $60." },
      {
        id: "m2",
        role: "assistant",
        duration: "1m 04s",
        steps: [
          { label: "Opened target.com", status: "done" },
          { label: "Search results didn’t load", status: "error" },
        ],
        notice: {
          kind: "error",
          text: "The store took too long to respond, so I stopped. This run wasn’t counted against your monthly runs.",
        },
      },
    ],
  },
  {
    id: "robot-vacuum",
    title: "Robot vacuum for pet hair",
    group: "Previous 7 days",
    status: "idle",
    browser: { state: "asleep", url: "target.com", page: "blank" },
    messages: [
      { id: "m1", role: "user", text: "Which robot vacuum under $300 is best for pet hair?" },
      {
        id: "m2",
        role: "assistant",
        duration: "1m 12s",
        steps: [
          { label: "Searched “robot vacuum pet hair”", status: "done" },
          { label: "Read 15 listings and 520 reviews", status: "done" },
        ],
        text: "I’d go with a model that has a rubber roller brush and a self-emptying base. They tangle less with long hair, and reviewers with two or more pets rated them highest.",
      },
    ],
  },
  {
    id: "gift-ideas",
    title: "Gift ideas for a 10-year-old",
    group: "Previous 7 days",
    status: "idle",
    browser: { state: "asleep", url: "target.com", page: "blank" },
    messages: [
      { id: "m1", role: "user", text: "Gift ideas for a 10-year-old who loves science, around $40." },
      {
        id: "m2",
        role: "assistant",
        duration: "58s",
        steps: [
          { label: "Searched “science kit kids”", status: "done" },
          { label: "Read 20 listings", status: "done" },
        ],
        text: "Top picks: a crystal-growing kit, a beginner microscope, and a build-your-own robot kit. All three are rated 4.5 stars or higher and fit your budget.",
      },
    ],
  },
];

export const promptSuggestions = [
  "Find wireless headphones under $150",
  "Compare the best-rated air fryers",
  "A birthday gift for a 10-year-old, around $40",
  "Restock my usual paper towels",
];

// Usage for the signed-in user. Set `used` to `limit` to preview the "out of runs" state.
export const usage = { plan: "Free" as "Free" | "Pro", used: 8, limit: 10, resetsOn: "Dec 28" };

export const targetSession = { cartItems: 1, signedIn: false, lastUsed: "Today, 2:16 PM" };

export function getConversation(id: string) {
  return conversations.find((c) => c.id === id);
}

export function formatPrice(price: number) {
  return `$${price.toFixed(2)}`;
}

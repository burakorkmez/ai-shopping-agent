import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://95a761b2ddc948114ea4ae711bcbd41f@o4509813037137920.ingest.de.sentry.io/4512510998872144",

  // Capture 100% of traces in dev, 10% in production
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
});

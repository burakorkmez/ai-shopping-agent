import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://95a761b2ddc948114ea4ae711bcbd41f@o4509813037137920.ingest.de.sentry.io/4512510998872144",

  // Capture 100% of traces in dev, 10% in production
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,

  // Session Replay, fully unmasked: text, input values and media are recorded as-is
  // (password fields stay masked by the SDK regardless).
  // Record every session in dev; 10% in production, plus 100% of sessions with an error
  integrations: [
    Sentry.replayIntegration({
      maskAllText: false,
      maskAllInputs: false,
      blockAllMedia: false,
    }),
  ],
  replaysSessionSampleRate: process.env.NODE_ENV === "development" ? 1.0 : 0.1,
  replaysOnErrorSampleRate: 1.0,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

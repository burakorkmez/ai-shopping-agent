import type { Metadata } from "next";
import { LegalPage } from "@/components/landing/legal-page";

export const metadata: Metadata = { title: "Privacy — Aisle" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="November 28, 2026"
      sections={[
        {
          heading: "What we store",
          body: "Your account details, your conversations with your agent, and the products it found for you. Payments are handled by our payment provider; we never see your card details.",
        },
        {
          heading: "Store sign-ins",
          body: "If you sign in to a store, you type directly into the live browser. We never see or store your password. Your session is kept in an isolated browser profile that you can reset anytime from settings.",
        },
        {
          heading: "Deleting your data",
          body: "Deleting your account removes your conversations, your saved browser profile and your account details.",
        },
      ]}
    />
  );
}

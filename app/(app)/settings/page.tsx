import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountRow, ConfirmButton } from "@/components/app/settings-parts";
import { UpgradeDialog } from "@/components/app/upgrade-dialog";
import { UsageMeter } from "@/components/app/usage-meter";
import { targetSession, usage } from "@/lib/fake-data";

export const metadata: Metadata = { title: "Settings — Aisle" };

export default function SettingsPage() {
  return (
    <main className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl space-y-6 px-5 py-10 sm:py-14">
        <h1 className="font-display text-3xl font-semibold uppercase tracking-tight">Settings</h1>

        <Section title="Account">
          <AccountRow />
        </Section>

        <Section title="Plan and usage" description="Runs that fail on our side are never counted.">
          <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
            <UsageMeter />
            {usage.plan === "Free" ? (
              <UpgradeDialog>
                <Button className="gap-2">
                  <Sparkles />
                  Upgrade to Pro
                </Button>
              </UpgradeDialog>
            ) : (
              // Opens the Stripe Customer Portal once billing is wired up.
              <Button variant="outline">Manage billing</Button>
            )}
          </div>
        </Section>

        <Section
          title="Target session"
          description="Your agent uses a private browser profile, so your cart (and sign-in, if you choose) carries over between chats."
        >
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <Detail label="Cart" value={`${targetSession.cartItems} item saved`} />
            <Detail label="Signed in to Target" value={targetSession.signedIn ? "Yes" : "No"} />
            <Detail label="Last used" value={targetSession.lastUsed} />
          </dl>
          <div className="mt-6">
            <ConfirmButton
              label="Reset Target session"
              title="Reset your Target session?"
              description="This clears your saved cart and signs your agent out of Target. Your conversations stay as they are."
              confirmLabel="Reset session"
            />
          </div>
        </Section>

        <Section title="Delete account" description="Permanently delete your account, conversations and saved browser session.">
          <ConfirmButton
            label="Delete account"
            title="Delete your account?"
            description="This permanently deletes your account, all conversations and your saved Target session, and cancels any subscription. This can’t be undone."
            confirmLabel="Delete account"
          />
        </Section>
      </div>
    </main>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/8 bg-surface p-6">
      <h2 className="font-medium">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  );
}

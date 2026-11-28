import Link from "next/link";
import { Suspense } from "react";
import { Show, UserButton } from "@clerk/nextjs";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/logo";

const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-background/40 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Logo />

        <ul className="hidden items-center gap-9 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-[13px] font-semibold uppercase tracking-[0.16em] text-foreground/75 transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <Suspense fallback={<div className="h-9 w-56" />}>
          <div className="flex items-center gap-5">
            <Show when="signed-out">
              <Link
                href="/sign-in"
                className="hidden text-[13px] font-semibold uppercase tracking-[0.16em] text-foreground/75 transition-colors hover:text-foreground sm:block"
              >
                Sign in
              </Link>
              <NavButton href="/sign-up">Get started</NavButton>
            </Show>
            <Show when="signed-in">
              <NavButton href="/chat">Open app</NavButton>
              <UserButton />
            </Show>
          </div>
        </Suspense>
      </nav>
    </header>
  );
}

function NavButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-2 rounded-md border border-white/20 px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.18em] transition-colors hover:border-white/40 hover:bg-white/5"
    >
      {children}
      <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}

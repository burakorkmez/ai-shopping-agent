import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Aisle home">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <path d="M12 2 2 22h4.5L12 10l5.5 12H22L12 2Z" fill="currentColor" />
        <path d="M9.2 22 12 16l2.8 6H9.2Z" className="fill-accent" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-[0.28em]">AISLE</span>
    </Link>
  );
}

const links = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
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

        <div className="flex items-center gap-5">
          <Link
            href="/sign-in"
            className="hidden text-[13px] font-semibold uppercase tracking-[0.16em] text-foreground/75 transition-colors hover:text-foreground sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="group flex items-center gap-2 rounded-md border border-white/20 px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.18em] transition-colors hover:border-white/40 hover:bg-white/5"
          >
            Get started
            <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </nav>
    </header>
  );
}

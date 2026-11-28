import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Aisle home">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <path d="M12 2 2 22h4.5L12 10l5.5 12H22L12 2Z" fill="currentColor" />
        <path d="M9.2 22 12 16l2.8 6H9.2Z" className="fill-brand" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-[0.28em]">AISLE</span>
    </Link>
  );
}

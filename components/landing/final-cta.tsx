import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ctaImage from "@/public/images/cta.png";

export function FinalCta() {
  return (
    <section className="px-6 pb-28">
      <div
        data-reveal
        className="relative isolate mx-auto flex min-h-[480px] max-w-7xl items-center overflow-hidden rounded-3xl border border-white/8 bg-black px-8 py-20 sm:px-14"
      >
        {/* Image is shifted right so the glowing bag sits beside the copy, not behind it. */}
        <div className="absolute inset-0 -z-10 opacity-40 md:-right-[30%] md:left-[5%] md:opacity-100">
          <Image src={ctaImage} alt="" fill placeholder="blur" sizes="90vw" className="animate-beam object-cover" />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/70 to-transparent" />

        <div className="max-w-xl">
          <h2 className="font-display text-4xl leading-tight font-semibold uppercase tracking-tight sm:text-6xl">
            Your next purchase, <span className="text-chrome">handled.</span>
          </h2>
          <p className="mt-5 max-w-md text-muted-foreground">
            Tell your agent what you need. It does the searching, you make the call.
          </p>
          <div className="mt-10 flex">
            <Link
              href="/sign-up"
              className="group flex items-center gap-3 rounded-md bg-foreground px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-background transition hover:bg-white hover:shadow-[0_0_50px_-8px] hover:shadow-brand/70"
            >
              Start for free
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

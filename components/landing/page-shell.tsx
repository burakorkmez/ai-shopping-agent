import { Footer } from "./footer";
import { Nav } from "./nav";
import { RevealOnScroll } from "./reveal-on-scroll";

/** Nav + footer frame shared by the public marketing pages. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main>{children}</main>
      <Footer />
      <RevealOnScroll />
    </>
  );
}

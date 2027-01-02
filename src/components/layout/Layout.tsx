import { useLocation, useOutlet } from "react-router";
import { AnimatePresence } from "motion/react";
import Header from "./Header";
import Footer from "./Footer";
import PageTransition from "./PageTransition";
import AskAI from "./AskAI";

export default function Layout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();

  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById("main");
          main?.setAttribute("tabindex", "-1");
          main?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-accent-lime focus:px-3 focus:py-2 focus:font-mono focus:text-xs focus:text-on-accent"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="min-h-[70dvh]">
        {/* Old page fades out, then the new one rises in (and sets the scroll position). */}
        <AnimatePresence mode="wait">
          <PageTransition key={pathname}>{outlet}</PageTransition>
        </AnimatePresence>
      </main>
      {/* The home page closes with its contact block, which carries the same sign-off. */}
      {pathname !== "/" && <Footer />}
      {/* The name ends flush with the page; only the project pages' phone bar needs room under it. */}
      {pathname.startsWith("/projects/") && <div aria-hidden className="h-[calc(4.5rem+env(safe-area-inset-bottom))] md:hidden" />}
      {/* Project pages on phones already have their own bar down there. */}
      <AskAI className={pathname.startsWith("/projects/") ? "max-md:hidden" : undefined} />
    </>
  );
}

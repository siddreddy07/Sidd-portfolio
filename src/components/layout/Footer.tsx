import { lazy, Suspense, useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { FiGlobe } from "react-icons/fi";
import { SITE } from "../../config/site";
import { useVisits } from "../../lib/visits";

// The globe (WebGL + flags) only loads once someone shows interest in it.
const loadDialog = () => import("../visitors/VisitorsDialog");
const VisitorsDialog = lazy(loadDialog);

// One line to close every page, on the same column as the content.
export default function Footer() {
  const visits = useVisits();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <footer className="border-t border-border-studio">
      <div className="mx-auto flex min-h-20 max-w-3xl flex-wrap items-center justify-center gap-x-6 text-center px-5 py-3 font-mono text-xs text-text-secondary md:px-8">
        <p>
          © {new Date().getFullYear()} {SITE.name}
        </p>
        {visits !== null && (
          <p aria-live="polite">
            <button
              type="button"
              onPointerEnter={loadDialog}
              onFocus={loadDialog}
              onClick={() => {
                setMounted(true);
                setOpen(true);
              }}
              aria-haspopup="dialog"
              className="group inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-text-primary"
            >
              <FiGlobe className="size-3.5 transition-transform duration-500 group-hover:rotate-[160deg]" aria-hidden />
              <span className="underline decoration-text-primary/25 underline-offset-4 group-hover:decoration-current">
                <span className="text-text-primary">{visits.toLocaleString("en-IN")}</span> {visits === 1 ? "visitor" : "visitors"}
              </span>
            </button>
          </p>
        )}
      </div>
      {/* On the body, so the dialog keeps the page's own theme. */}
      {mounted &&
        createPortal(
          <Suspense fallback={null}>
            <VisitorsDialog open={open} onClose={close} />
          </Suspense>,
          document.body,
        )}
    </footer>
  );
}

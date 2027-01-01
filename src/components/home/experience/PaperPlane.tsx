import type { Ref } from "react";

/** A folded dart: two wings and a keel, three flat faces held in CSS 3D. It only ever moves by transform. */
export default function PaperPlane({ bodyRef, className = "" }: { bodyRef: Ref<HTMLDivElement>; className?: string }) {
  return (
    <div className={`ct-plane ${className}`} aria-hidden>
      <div ref={bodyRef} className="ct-body">
        <span className="ct-far" />
        <span className="ct-keel" />
        <span className="ct-near" />
      </div>
    </div>
  );
}

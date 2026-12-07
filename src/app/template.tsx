import { ViewTransition } from "react";

/**
 * Re-mounts on every navigation. With View Transitions the outgoing page fades
 * up and away while the new one rises in (see `.page` in globals.css); the
 * header is anchored, so there is never a blank frame. Browsers without View
 * Transitions fall back to the CSS `page-in` entrance. Back/forward navigation
 * is not animated, which keeps scroll restoration intact.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className="page-transition">{children}</div>
    </ViewTransition>
  );
}

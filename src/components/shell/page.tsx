import { ViewTransition, type ReactNode } from "react";

/**
 * Page-level view transition. It lives in each page (not the layout) because
 * layouts persist across navigations, so their enter/exit never fire.
 */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div className={className}>{children}</div>
    </ViewTransition>
  );
}

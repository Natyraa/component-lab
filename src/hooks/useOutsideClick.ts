import { useEffect, type RefObject } from "react";

/**
 * Calls `handler` on any pointer event whose target is outside
 * `containerRef`. Used by Dropdown to close the menu when the user
 * clicks elsewhere on the page.
 */
export function useOutsideClick(
  containerRef: RefObject<HTMLElement | null>,
  handler: () => void,
  isActive: boolean
) {
  useEffect(() => {
    if (!isActive) return;

    function handlePointerDown(e: PointerEvent) {
      const container = containerRef.current;
      if (!container) return;
      if (e.target instanceof Node && !container.contains(e.target)) {
        handler();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isActive, containerRef, handler]);
}

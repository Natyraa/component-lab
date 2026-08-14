import { cloneElement, useId, useState, type ReactElement } from "react";
import "./tooltip.css";

interface TooltipProps {
  content: string;
  placement?: "top" | "bottom";
  children: ReactElement<{
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
    onFocus?: () => void;
    onBlur?: () => void;
    "aria-describedby"?: string;
  }>;
}

/**
 * Shows on hover *and* on keyboard focus — a tooltip that only appears on
 * mouseover is invisible to keyboard-only users, which is a common a11y
 * gap. The trigger is `cloneElement`d with the event handlers and
 * `aria-describedby` merged in, so this works with any single child
 * element (a button, a span, an icon) without needing its own wrapper
 * element that could break the child's layout.
 */
export function Tooltip({ content, placement = "top", children }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const tooltipId = useId();

  function show() {
    setIsVisible(true);
  }
  function hide() {
    setIsVisible(false);
  }

  const trigger = cloneElement(children, {
    onMouseEnter: show,
    onMouseLeave: hide,
    onFocus: show,
    onBlur: hide,
    "aria-describedby": isVisible ? tooltipId : undefined,
  });

  return (
    <span className="tooltip-wrapper">
      {trigger}
      {isVisible && (
        <span role="tooltip" id={tooltipId} className={`tooltip-bubble tooltip-${placement}`}>
          {content}
        </span>
      )}
    </span>
  );
}

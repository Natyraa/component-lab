import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useOutsideClick } from "../../hooks/useOutsideClick";
import "./dropdown.css";

export interface DropdownOption {
  value: string;
  label: string;
}

interface DropdownProps {
  label: string;
  options: DropdownOption[];
  onSelect: (option: DropdownOption) => void;
}

/**
 * A menu button using the "roving tabindex" pattern: only the currently
 * highlighted item is in the Tab order (tabIndex 0), every other item is
 * tabIndex -1. Arrow keys move the highlight and, via .focus(), the
 * actual browser focus — the menu never needs more than one Tab stop
 * from the rest of the page, which is what screen readers and keyboard
 * users expect from a native <select>.
 */
export function Dropdown({ label, options, onSelect }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const menuId = useId();

  useOutsideClick(containerRef, () => setIsOpen(false), isOpen);

  function open() {
    setIsOpen(true);
    setHighlightedIndex(0);
  }

  // Moves focus into the menu once it has actually mounted. Tying this to
  // an effect (rather than focusing right after setIsOpen in the click
  // handler) matters because the menu's DOM doesn't exist yet at the
  // moment open() runs — React hasn't committed the new render. An effect
  // is guaranteed to run after that commit, so itemRefs are populated by
  // the time it fires.
  useEffect(() => {
    if (isOpen) itemRefs.current[0]?.focus();
  }, [isOpen]);

  function close({ refocusTrigger = true } = {}) {
    setIsOpen(false);
    if (refocusTrigger) triggerRef.current?.focus();
  }

  function selectOption(option: DropdownOption) {
    onSelect(option);
    close();
  }

  function moveHighlight(nextIndex: number) {
    const clamped = Math.max(0, Math.min(options.length - 1, nextIndex));
    setHighlightedIndex(clamped);
    itemRefs.current[clamped]?.focus();
  }

  function handleTriggerKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowDown" && !isOpen) {
      e.preventDefault();
      open();
    }
  }

  function handleItemKeyDown(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        moveHighlight(index + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        moveHighlight(index - 1);
        break;
      case "Home":
        e.preventDefault();
        moveHighlight(0);
        break;
      case "End":
        e.preventDefault();
        moveHighlight(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        selectOption(options[index]);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close({ refocusTrigger: false });
        break;
    }
  }

  return (
    <div className="dropdown" ref={containerRef}>
      <button
        type="button"
        ref={triggerRef}
        className="dropdown-trigger"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleTriggerKeyDown}
      >
        {label}
        <span aria-hidden="true" className="dropdown-caret">
          {isOpen ? "▲" : "▼"}
        </span>
      </button>

      {isOpen && (
        <div className="dropdown-menu" role="menu" id={menuId}>
          {options.map((option, index) => (
            <button
              key={option.value}
              type="button"
              role="menuitem"
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              tabIndex={index === highlightedIndex ? 0 : -1}
              className={`dropdown-item ${index === highlightedIndex ? "is-highlighted" : ""}`}
              onMouseEnter={() => setHighlightedIndex(index)}
              onClick={() => selectOption(option)}
              onKeyDown={(e) => handleItemKeyDown(e, index)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

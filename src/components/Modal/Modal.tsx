import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  useEffect,
  useId,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import "./modal.css";

export interface ModalHandle {
  open: () => void;
  close: () => void;
}

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose?: () => void;
}

/**
 * Imperative, not prop-driven, on purpose: a modal's open/closed state is
 * usually triggered by an action (a button click) rather than derived
 * from render data, so exposing open()/close() via a ref reads more
 * directly at the call site than threading an `isOpen` boolean and a
 * setter down through props. useImperativeHandle is what makes that
 * possible while keeping the internal state (`isOpen`) private to the
 * component — the parent gets exactly two methods, nothing else.
 */
export const Modal = forwardRef<ModalHandle, ModalProps>(function Modal(
  { title, children, onClose },
  ref
) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useImperativeHandle(ref, () => ({
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
  }));

  useFocusTrap(containerRef, isOpen);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function close() {
    setIsOpen(false);
    onClose?.();
  }

  if (!isOpen) return null;

  return createPortal(
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div
        ref={containerRef}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="modal-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="modal-close" onClick={close} aria-label="Close dialog">
            ×
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>,
    document.body
  );
});

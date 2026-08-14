import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef } from "react";
import { Modal, type ModalHandle } from "../components/Modal/Modal";

function TestHarness({ onClose }: { onClose?: () => void }) {
  const modalRef = useRef<ModalHandle>(null);
  return (
    <div>
      <button onClick={() => modalRef.current?.open()}>Open</button>
      <input placeholder="outside input" />
      <Modal ref={modalRef} title="Test modal" onClose={onClose}>
        <button>Inside action</button>
      </Modal>
    </div>
  );
}

describe("Modal", () => {
  it("is not rendered until open() is called via the ref", () => {
    render(<TestHarness />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens when the imperative open() handle is called", async () => {
    const user = userEvent.setup();
    render(<TestHarness />);

    await user.click(screen.getByText("Open"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Test modal")).toBeInTheDocument();
  });

  it("has the correct dialog ARIA attributes", async () => {
    const user = userEvent.setup();
    render(<TestHarness />);
    await user.click(screen.getByText("Open"));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-labelledby");
  });

  it("moves focus into the modal on open", async () => {
    const user = userEvent.setup();
    render(<TestHarness />);
    await user.click(screen.getByText("Open"));

    await waitFor(() => {
      expect(screen.getByLabelText("Close dialog")).toHaveFocus();
    });
  });

  it("closes on Escape and calls onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<TestHarness onClose={onClose} />);

    await user.click(screen.getByText("Open"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("restores focus to the trigger button after closing", async () => {
    const user = userEvent.setup();
    render(<TestHarness />);

    const openButton = screen.getByText("Open");
    await user.click(openButton);
    await user.keyboard("{Escape}");

    await waitFor(() => expect(openButton).toHaveFocus());
  });

  it("closes when clicking the overlay but not when clicking inside the panel", async () => {
    const user = userEvent.setup();
    render(<TestHarness />);
    await user.click(screen.getByText("Open"));

    // Clicking inside the panel should not close it.
    await user.click(screen.getByText("Inside action"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Clicking the overlay itself (outside the panel) should close it.
    const dialog = screen.getByRole("dialog");
    const overlay = dialog.parentElement!;
    await user.click(overlay);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

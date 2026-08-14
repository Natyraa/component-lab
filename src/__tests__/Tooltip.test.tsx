import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tooltip } from "../components/Tooltip/Tooltip";

describe("Tooltip", () => {
  it("is not visible initially", () => {
    render(
      <Tooltip content="Helpful text">
        <button>Trigger</button>
      </Tooltip>
    );
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("shows on mouse hover", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Helpful text">
        <button>Trigger</button>
      </Tooltip>
    );

    await user.hover(screen.getByText("Trigger"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Helpful text");
  });

  it("hides on mouse unhover", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Helpful text">
        <button>Trigger</button>
      </Tooltip>
    );

    const trigger = screen.getByText("Trigger");
    await user.hover(trigger);
    await user.unhover(trigger);

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("shows on keyboard focus, not just mouse hover", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Helpful text">
        <button>Trigger</button>
      </Tooltip>
    );

    await user.tab();
    expect(screen.getByText("Trigger")).toHaveFocus();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });

  it("links the trigger to the tooltip via aria-describedby", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Helpful text">
        <button>Trigger</button>
      </Tooltip>
    );

    const trigger = screen.getByText("Trigger");
    await user.hover(trigger);

    const tooltip = screen.getByRole("tooltip");
    expect(trigger).toHaveAttribute("aria-describedby", tooltip.id);
  });
});

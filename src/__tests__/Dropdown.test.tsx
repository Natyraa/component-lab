import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dropdown, type DropdownOption } from "../components/Dropdown/Dropdown";

const options: DropdownOption[] = [
  { value: "a", label: "Option A" },
  { value: "b", label: "Option B" },
  { value: "c", label: "Option C" },
];

describe("Dropdown", () => {
  it("is closed by default", () => {
    render(<Dropdown label="Choose" options={options} onSelect={() => {}} />);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens on trigger click and shows all options", async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Choose" options={options} onSelect={() => {}} />);

    await user.click(screen.getByRole("button", { name: /choose/i }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(3);
  });

  it("sets aria-expanded correctly", async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Choose" options={options} onSelect={() => {}} />);
    const trigger = screen.getByRole("button", { name: /choose/i });

    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("calls onSelect with the clicked option and closes the menu", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Dropdown label="Choose" options={options} onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: /choose/i }));
    await user.click(screen.getByText("Option B"));

    expect(onSelect).toHaveBeenCalledWith(options[1]);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Choose" options={options} onSelect={() => {}} />);
    const trigger = screen.getByRole("button", { name: /choose/i });

    await user.click(trigger);
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("only the highlighted item is in the tab order (roving tabindex)", async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Choose" options={options} onSelect={() => {}} />);
    await user.click(screen.getByRole("button", { name: /choose/i }));

    const items = screen.getAllByRole("menuitem");
    expect(items[0]).toHaveAttribute("tabindex", "0");
    expect(items[1]).toHaveAttribute("tabindex", "-1");
    expect(items[2]).toHaveAttribute("tabindex", "-1");
  });
});

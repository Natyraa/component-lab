import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs } from "../components/Tabs/Tabs";

function ThreeTabs() {
  return (
    <Tabs defaultValue="one">
      <Tabs.List>
        <Tabs.Tab value="one">One</Tabs.Tab>
        <Tabs.Tab value="two">Two</Tabs.Tab>
        <Tabs.Tab value="three">Three</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel value="one">Panel one content</Tabs.Panel>
        <Tabs.Panel value="two">Panel two content</Tabs.Panel>
        <Tabs.Panel value="three">Panel three content</Tabs.Panel>
      </Tabs.Panels>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("shows the defaultValue panel initially", () => {
    render(<ThreeTabs />);
    expect(screen.getByText("Panel one content")).toBeVisible();
  });

  it("switches panels on tab click", async () => {
    const user = userEvent.setup();
    render(<ThreeTabs />);

    await user.click(screen.getByRole("tab", { name: "Two" }));
    expect(screen.getByText("Panel two content")).toBeVisible();
  });

  it("sets aria-selected only on the active tab", async () => {
    const user = userEvent.setup();
    render(<ThreeTabs />);

    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("aria-selected", "false");

    await user.click(screen.getByRole("tab", { name: "Two" }));
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("aria-selected", "true");
  });

  it("only the selected tab is in the tab order", () => {
    render(<ThreeTabs />);
    expect(screen.getByRole("tab", { name: "One" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "Two" })).toHaveAttribute("tabindex", "-1");
  });

  it("ArrowRight moves selection to the next tab", async () => {
    const user = userEvent.setup();
    render(<ThreeTabs />);

    screen.getByRole("tab", { name: "One" }).focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
    expect(screen.getByText("Panel two content")).toBeVisible();
  });

  it("ArrowRight wraps from the last tab to the first", async () => {
    const user = userEvent.setup();
    render(<ThreeTabs />);

    screen.getByRole("tab", { name: "Three" }).focus();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "One" })).toHaveFocus();
  });

  it("End moves selection to the last tab", async () => {
    const user = userEvent.setup();
    render(<ThreeTabs />);

    screen.getByRole("tab", { name: "One" }).focus();
    await user.keyboard("{End}");

    expect(screen.getByRole("tab", { name: "Three" })).toHaveFocus();
  });

  it("throws a clear error if Tabs.Tab is used outside <Tabs>", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Tabs.Tab value="x">Orphan</Tabs.Tab>)).toThrow(
      "<Tabs.Tab> must be rendered inside <Tabs>"
    );
    spy.mockRestore();
  });
});

// id: ADR-2027-01-01-k7d
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useLeaveGuard } from "../src/index.ts";

const opened = vi.fn();

function Page({ stuck }: { stuck: boolean }) {
  useLeaveGuard(stuck, "Leave?");
  return (
    <div
      onClick={(event) => {
        event.preventDefault();
        opened();
      }}
    >
      <a href="/other">Other page</a>
      <a href="/other" target="_blank">
        New window
      </a>
      <button type="button">Stay</button>
    </div>
  );
}

afterEach(() => {
  cleanup();
  opened.mockClear();
  vi.restoreAllMocks();
});

const click = (text: string, keys = {}) => fireEvent.click(screen.getByText(text), keys);

it("asks before a link leaves a change that cannot be stored", () => {
  const ask = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  render(<Page stuck />);
  click("Other page");
  expect(opened).not.toHaveBeenCalled();
  click("Other page");
  expect(opened).toHaveBeenCalledOnce();
  expect(ask).toHaveBeenCalledWith("Leave?");
});

it("does not ask for a click that keeps the page, or when all is stored", () => {
  const ask = vi.spyOn(window, "confirm").mockReturnValue(false);
  const { rerender } = render(<Page stuck />);
  click("New window");
  click("Stay");
  click("Other page", { metaKey: true });
  rerender(<Page stuck={false} />);
  click("Other page");
  expect(ask).not.toHaveBeenCalled();
  expect(opened).toHaveBeenCalledTimes(4);
});

// id: ADR-0001
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Badge,
  ChipGroup,
  ErrorState,
  Modal,
  Shell,
  Sidebar,
  Tabs,
  ThemeSwitch,
  THEME_STORAGE_KEY,
} from "../src/index.ts";
import { DEMO_GROUPS, DemoPage } from "../demo/DemoPage.tsx";

function setPhoneWidth(phone: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: phone,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

describe("Sidebar", () => {
  it("shows one navigation landmark per group and marks the current page", () => {
    render(<Sidebar brand="OrgMe" groups={DEMO_GROUPS} currentId="notes" />);
    expect(screen.getAllByRole("navigation").map((n) => n.getAttribute("aria-label"))).toEqual([
      "OrgMe",
      "Bookmarks",
      "Corpus",
    ]);
    expect(screen.getByRole("link", { name: "Notes" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Today" })).not.toHaveAttribute("aria-current");
  });

  it("shows a disabled item as text, not as a link", () => {
    render(<Sidebar brand="OrgMe" groups={DEMO_GROUPS} />);
    expect(screen.queryByRole("link", { name: /Import/ })).toBeNull();
    expect(screen.getByText("Import (not started)")).toHaveAttribute("aria-disabled", "true");
  });

  it("lets a router render the link", () => {
    render(
      <Sidebar
        brand="OrgMe"
        groups={DEMO_GROUPS}
        renderLink={(item, props) => (
          <button type="button" {...props}>
            {item.label}
          </button>
        )}
      />,
    );
    expect(screen.getByRole("button", { name: "Links" })).toHaveClass("ui-nav");
  });
});

describe("Shell", () => {
  function renderShell() {
    return render(
      <Shell sidebar={(close) => <Sidebar brand="OrgMe" groups={DEMO_GROUPS} onNavigate={close} />}>
        <p>content</p>
      </Shell>,
    );
  }

  it("keeps the sidebar usable at desktop width", () => {
    setPhoneWidth(false);
    renderShell();
    expect(screen.getByRole("complementary", { name: "Navigation" })).not.toHaveAttribute("inert");
  });

  it("makes the closed phone drawer inert, opens it, and closes it with Escape", async () => {
    setPhoneWidth(true);
    const user = userEvent.setup();
    renderShell();
    const bar = screen.getByRole("complementary", { hidden: true, name: "Navigation" });
    const menu = screen.getByRole("button", { name: "Open menu" });
    expect(bar).toHaveAttribute("inert");
    expect(menu).toHaveAttribute("aria-expanded", "false");

    await user.click(menu);
    expect(bar).not.toHaveAttribute("inert");
    expect(bar).toHaveClass("ui-sidebar--open");
    expect(bar.contains(document.activeElement)).toBe(true);

    await user.keyboard("{Escape}");
    expect(bar).toHaveAttribute("inert");
    expect(menu).toHaveFocus();
  });

  it("closes the phone drawer after a click on a link", async () => {
    setPhoneWidth(true);
    const user = userEvent.setup();
    renderShell();
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    await user.click(screen.getByRole("link", { name: "Notes" }));
    expect(screen.getByRole("complementary", { hidden: true, name: "Navigation" })).toHaveAttribute(
      "inert",
    );
  });
});

describe("ThemeSwitch", () => {
  it("follows the system until a manual choice, and stores that choice", async () => {
    const user = userEvent.setup();
    render(<ThemeSwitch />);
    const root = document.documentElement;
    expect(root).not.toHaveAttribute("data-theme");
    expect(screen.getByRole("button", { name: "System" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Dark" }));
    expect(root).toHaveAttribute("data-theme", "dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    await user.click(screen.getByRole("button", { name: "System" }));
    expect(root).not.toHaveAttribute("data-theme");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("starts from the stored choice", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    render(<ThemeSwitch />);
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(screen.getByRole("button", { name: "Light" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("Modal", () => {
  function Opener() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          open
        </button>
        {open && (
          <Modal onClose={() => setOpen(false)} labelledBy="t">
            <h2 id="t">Title</h2>
            <button type="button">first</button>
            <button type="button">last</button>
          </Modal>
        )}
      </>
    );
  }

  it("moves focus in, wraps Tab, closes on Escape, and returns focus", async () => {
    const user = userEvent.setup();
    render(<Opener />);
    const opener = screen.getByRole("button", { name: "open" });
    await user.click(opener);
    expect(screen.getByRole("dialog", { name: "Title" })).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("button", { name: "first" })).toHaveFocus();

    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "first" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(opener).toHaveFocus();
  });

  /** The step that removes a dialog ends with its microtasks. The next task can be a key of the person. */
  function recordFocusAfterClose(): (Element | null)[] {
    const focus: (Element | null)[] = [];
    const observer = new MutationObserver(() => {
      if (screen.queryByRole("dialog")) return;
      observer.disconnect();
      queueMicrotask(() => focus.push(document.activeElement));
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return focus;
  }

  /** A page with a form stores the last change first, and closes the dialog after that. */
  function LateOpener() {
    const [open, setOpen] = useState(false);
    async function closeLater() {
      await Promise.resolve();
      setOpen(false);
    }
    return (
      <div tabIndex={-1}>
        <button type="button" onClick={() => setOpen(true)}>
          open
        </button>
        {open && (
          <Modal onClose={() => void closeLater()} label="Sample">
            <button type="button">first</button>
          </Modal>
        )}
      </div>
    );
  }

  it("returns the focus in the step that removes the dialog, also when the close waits", async () => {
    render(<LateOpener />);
    const opener = screen.getByRole("button", { name: "open" });
    opener.focus();
    fireEvent.click(opener);
    expect(screen.getByRole("button", { name: "first" })).toHaveFocus();

    const focus = recordFocusAfterClose();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(focus).toEqual([opener]));
  });

  it("returns the focus after a click on the backdrop inside a page that can take the focus", async () => {
    const user = userEvent.setup();
    render(<LateOpener />);
    const opener = screen.getByRole("button", { name: "open" });
    await user.click(opener);
    await user.click(screen.getByRole("dialog").parentElement!);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(opener).toHaveFocus();
  });

  it("keeps the focus in an open dialog in the strict mode of React", async () => {
    const user = userEvent.setup();
    render(
      <StrictMode>
        <LateOpener />
      </StrictMode>,
    );
    await user.click(screen.getByRole("button", { name: "open" }));
    expect(screen.getByRole("button", { name: "first" })).toHaveFocus();
  });

  it("returns the focus to an opener that is disabled while the dialog is open", async () => {
    function DisabledOpener() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" disabled={open} onClick={() => setOpen(true)}>
            open
          </button>
          {open && <Modal onClose={() => setOpen(false)} label="Sample" children="body" />}
        </>
      );
    }
    const user = userEvent.setup();
    render(<DisabledOpener />);
    await user.click(screen.getByRole("button", { name: "open" }));
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "open" })).toHaveFocus();
  });

  it("returns the focus to the first opener when two nested dialogs close together", async () => {
    function NestedOpener() {
      const [depth, setDepth] = useState(0);
      return (
        <>
          <button type="button" onClick={() => setDepth(1)}>
            open
          </button>
          {depth > 0 && (
            <Modal onClose={() => setDepth(0)} label="Outer">
              <button type="button" onClick={() => setDepth(2)}>
                more
              </button>
              {depth > 1 && (
                <Modal onClose={() => setDepth(0)} label="Inner">
                  <button type="button">first</button>
                </Modal>
              )}
            </Modal>
          )}
        </>
      );
    }
    const user = userEvent.setup();
    render(<NestedOpener />);
    await user.click(screen.getByRole("button", { name: "open" }));
    await user.click(screen.getByRole("button", { name: "more" }));
    expect(screen.getByRole("button", { name: "first" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "open" })).toHaveFocus();
  });

  it("closes on a click on the backdrop, not on a click in the panel", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <Modal onClose={onClose} label="Sample">
        <p>body</p>
      </Modal>,
    );
    await user.click(screen.getByText("body"));
    expect(onClose).not.toHaveBeenCalled();
    await user.click(screen.getByRole("dialog").parentElement!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("Tabs", () => {
  it("selects with the arrow keys and keeps only the selected tab in the tab order", async () => {
    function Host() {
      const [tab, setTab] = useState("a");
      return (
        <Tabs
          label="Views"
          selected={tab}
          onSelect={setTab}
          tabs={[
            { id: "a", label: "A" },
            { id: "b", label: "B" },
          ]}
        >
          panel {tab}
        </Tabs>
      );
    }
    const user = userEvent.setup();
    render(<Host />);
    const [a, b] = screen.getAllByRole("tab");
    expect(b).toHaveAttribute("tabindex", "-1");
    await user.click(a);
    await user.keyboard("{ArrowRight}");
    expect(b).toHaveFocus();
    expect(b).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("panel b");
    await user.keyboard("{ArrowRight}");
    expect(a).toHaveAttribute("aria-selected", "true");
  });
});

describe("ChipGroup", () => {
  it("presses one chip and reports its value", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <ChipGroup
        label="Side"
        allLabel="All"
        value=""
        onChange={onChange}
        options={[{ value: "a", label: "Side A" }]}
      />,
    );
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Side A" }));
    expect(onChange).toHaveBeenCalledWith("a");
  });
});

describe("ErrorState and Badge", () => {
  it("announces the error and offers a control that loads again", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<ErrorState onRetry={onRetry}>The server did not answer.</ErrorState>);
    expect(screen.getByRole("alert")).toHaveTextContent("The server did not answer.");
    await user.click(screen.getByRole("button", { name: "Load again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("maps a tone to its class", () => {
    render(<Badge tone="warn">open</Badge>);
    expect(screen.getByText("open")).toHaveClass("ui-badge", "ui-badge--warn");
  });
});

describe("demo page", () => {
  it("shows each part that W-28 names", async () => {
    setPhoneWidth(false);
    const user = userEvent.setup();
    render(<DemoPage />);
    expect(screen.getAllByRole("navigation")).toHaveLength(3);
    expect(screen.getByRole("heading", { level: 1, name: "Timeline" })).toBeInTheDocument();
    expect(screen.getByText("open items")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Side" })).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: "Views" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Theme" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Sample person B refuses/ }));
    expect(screen.getByRole("complementary", { name: "Record" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Open the dialog" }));
    expect(screen.getByRole("dialog", { name: "Sample dialog" })).toBeInTheDocument();
  });
});

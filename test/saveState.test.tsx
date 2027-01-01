// id: ADR-2027-01-01-k7d
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { DoneButtons, SAVE_LABELS, SaveState, leaveWhenStored, useAutosave } from "../src/index.ts";

interface FormProps {
  write: (name: string) => Promise<unknown>;
  onDone?: () => void;
  german?: boolean;
  submit?: boolean;
}

function NameForm({ write, onDone = () => {}, german, submit }: FormProps) {
  const [name, setName] = useState("Ada");
  const save = useAutosave(name || null, write);
  const labels = german ? SAVE_LABELS.de : undefined;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void leaveWhenStored(save, onDone);
      }}
    >
      <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
      <SaveState
        save={save}
        labels={labels}
        problemText={german ? (error) => (error as Error).message : undefined}
        onUndo={() => setName("Ada")}
      />
      <DoneButtons save={save} labels={labels} onDone={onDone} submit={submit} />
    </form>
  );
}

const typeName = (text: string) => userEvent.type(screen.getByLabelText("Name"), text);

it("says that a change is stored, without a save button", async () => {
  render(<NameForm write={async () => {}} />);
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
  await typeName("x");
  expect(screen.getByRole("status")).toHaveTextContent("Saving …");
  expect(await screen.findByText("Saved.")).toBeVisible();
  expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Done"]);
});

it("stores the last change before it closes", async () => {
  const write = vi.fn(async () => {});
  const onDone = vi.fn(() => expect(write).toHaveBeenCalledWith("Adax"));
  render(<NameForm write={write} onDone={onDone} submit />);
  await typeName("x");
  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(onDone).toHaveBeenCalledOnce();
});

it("names a failed write, tries it again, and keeps the form open until then", async () => {
  const write = vi.fn(async () => {});
  write.mockRejectedValue(new Error("Kein Platz."));
  const onDone = vi.fn();
  render(<NameForm write={write} onDone={onDone} german />);
  await typeName("x");
  await userEvent.click(screen.getByRole("button", { name: "Fertig" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Kein Platz.");
  expect(onDone).not.toHaveBeenCalled();
  write.mockResolvedValue(undefined);
  await userEvent.click(screen.getByRole("button", { name: "Noch einmal speichern" }));
  expect(await screen.findByText("Gespeichert.")).toBeVisible();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByRole("status").parentElement).toHaveFocus();
});

it("closes without a change that cannot be stored only when the person says so", async () => {
  const write = vi.fn(async () => {});
  const onDone = vi.fn();
  render(<NameForm write={write} onDone={onDone} />);
  await userEvent.clear(screen.getByLabelText("Name"));
  expect(screen.getByRole("status")).toHaveTextContent("Not saved yet");
  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(onDone).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Close without saving" }));
  expect(onDone).toHaveBeenCalledOnce();
  expect(write).not.toHaveBeenCalled();
});

it("shows what is stored again in a form that is not valid", async () => {
  render(<NameForm write={async () => {}} />);
  await userEvent.clear(screen.getByLabelText("Name"));
  await userEvent.click(screen.getByRole("button", { name: "Discard the changes" }));
  expect(screen.getByLabelText("Name")).toHaveValue("Ada");
});

it("shows what is stored again after a failed write without a text of its own", async () => {
  render(<NameForm write={() => Promise.reject(new Error("internal"))} />);
  await typeName("x");
  expect(await screen.findByRole("alert")).toHaveTextContent("Not saved.");
  await userEvent.click(screen.getByRole("button", { name: "Discard the changes" }));
  expect(screen.getByLabelText("Name")).toHaveValue("Ada");
  expect(screen.queryByRole("alert")).toBeNull();
  // The button is gone. The focus stays in the form.
  expect(screen.getByRole("status").parentElement).toHaveFocus();
});

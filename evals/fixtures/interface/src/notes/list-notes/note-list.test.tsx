import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";

import { NoteList } from "./note-list.tsx";

afterEach(cleanup);

test("lists each note", () => {
  render(<NoteList notes={[{ id: 1, folder: "Home", text: "Buy milk", createdAt: "2026-03-04" }, { id: 2, folder: "Home", text: "Water the plants", createdAt: "2026-03-03" }]} />);

  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Buy milk", "Water the plants"]);
});

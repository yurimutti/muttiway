import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

import { themeInitScript } from "@acme/ui/lib/theme";

const indexHtml = readFileSync(
  path.resolve(import.meta.dirname, "../../index.html"),
  "utf8",
);

it("inlines the design system's theme script in the document head", () => {
  expect(indexHtml).toContain(`<script>${themeInitScript()}</script>\n  </head>`);
});

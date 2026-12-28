import { render } from "@testing-library/react";
import { expect, it } from "vitest";

import { AcmeMark } from "../mark.tsx";

function numberOf(element: Element | null, attribute: string): number {
  return Number(element?.getAttribute(attribute));
}

it("frames the micro mark on its own centre", () => {
  const { container } = render(<AcmeMark size="micro" />);
  const svg = container.querySelector("svg");
  const shape = container.querySelector("rect");

  const [minX = 0, minY = 0, width = 0, height = 0] = (svg?.getAttribute("viewBox") ?? "")
    .split(" ")
    .map(Number);
  const shapeLeft = numberOf(shape, "x");
  const shapeRight = shapeLeft + numberOf(shape, "width");
  const shapeTop = numberOf(shape, "y");
  const shapeBottom = shapeTop + numberOf(shape, "height");

  expect(minX + width / 2).toBeCloseTo((shapeLeft + shapeRight) / 2, 0);
  expect(minY + height / 2).toBeCloseTo((shapeTop + shapeBottom) / 2, 0);
});

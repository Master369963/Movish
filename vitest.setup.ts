import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => cleanup());

// next/font only works inside the Next compiler. Give the fonts in use a dummy
// class. Add any new Google font a component imports to this list.
vi.mock("next/font/google", () => {
  const font = () => ({ className: "", style: {} });
  return { Lexend: font, Roboto_Flex: font, Irish_Grover: font };
});

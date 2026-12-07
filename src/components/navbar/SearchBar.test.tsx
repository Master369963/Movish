import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SearchBar from "./SearchBar";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

describe("SearchBar", () => {
  it("encodes the search text in the URL", () => {
    render(<SearchBar />);
    const box = screen.getByRole("textbox");
    fireEvent.change(box, { target: { value: "Fast & Furious" } });
    fireEvent.submit(box.closest("form")!);
    expect(push).toHaveBeenCalledWith("/search?q=Fast%20%26%20Furious");
  });

  it("keeps the search button disabled while the box is empty", () => {
    render(<SearchBar />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});

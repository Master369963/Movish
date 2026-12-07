import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SearchPage from "./page";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/search",
  useRouter: () => ({ push: vi.fn() }),
}));

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({ results: [], total_pages: 0 }),
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe("SearchPage", () => {
  it("shows a prompt and calls no API when the URL has no search text", async () => {
    render(await SearchPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByText("Enter a movie name to search.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("treats search text made only of spaces as empty", async () => {
    render(await SearchPage({ searchParams: Promise.resolve({ q: "   " }) }));
    expect(screen.getByText("Enter a movie name to search.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("uses the first value when q is repeated, and trims it", async () => {
    render(
      await SearchPage({
        searchParams: Promise.resolve({ q: ["  matrix ", "alien"] }),
      }),
    );
    expect(String(fetchMock.mock.calls[0][0])).toContain("query=matrix&");
    expect(screen.getByText("Search keyword: matrix")).toBeInTheDocument();
  });

  it("falls back to page 1 when the page parameter is not valid", async () => {
    for (const bad of ["abc", "0", "-1", "1.5", "501"]) {
      fetchMock.mockClear();
      await SearchPage({ searchParams: Promise.resolve({ q: "x", page: bad }) });
      expect(String(fetchMock.mock.calls[0][0])).toMatch(/&page=1$/);
    }
  });

  it("encodes the search text in the API request", async () => {
    render(
      await SearchPage({ searchParams: Promise.resolve({ q: "Fast & Furious" }) }),
    );
    const url = String(fetchMock.mock.calls[0][0]);
    expect(url).toContain("query=Fast%20%26%20Furious&");
    expect(url).not.toContain("3//search");
    expect(screen.getByText(/Search keyword: fast & furious/)).toBeInTheDocument();
  });

  it("shows the empty result message", async () => {
    render(await SearchPage({ searchParams: Promise.resolve({ q: "zzz" }) }));
    expect(screen.getByText("No result found.")).toBeInTheDocument();
  });
});

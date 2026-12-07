import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import MovieDetails from "./page";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

afterEach(() => fetchMock.mockReset());

const page = (id: string) => MovieDetails({ params: Promise.resolve({ id }) });

describe("MovieDetails", () => {
  it("shows the movie when TMDB returns it", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        title: "Fight Club",
        genres: [{ name: "Drama" }],
        overview: "An insomniac office worker...",
        release_date: "1999-10-15",
        vote_count: 100,
        vote_average: 8.4,
        poster_path: "/p.jpg",
        backdrop_path: "/b.jpg",
      }),
    });
    render(await page("550"));
    expect(screen.getByRole("heading", { name: "Fight Club" })).toBeInTheDocument();
    expect(screen.getByText("Drama")).toBeInTheDocument();
  });

  it("returns 404 when TMDB does not know the id", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ status_code: 34 }),
    });
    await expect(page("999999999")).rejects.toThrow("NOT_FOUND");
  });

  it("shows the error page, not 404, when TMDB fails", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
    await expect(page("550")).rejects.toThrow("Failed to fetch data");
  });

  it("returns 404 without calling TMDB when the id is not a number", async () => {
    await expect(page("abc")).rejects.toThrow("NOT_FOUND");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

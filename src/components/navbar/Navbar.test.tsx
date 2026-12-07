import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Navbar from "./Navbar";
import NavbarItem, { NavbarLink } from "./NavbarItem";

const nav = vi.hoisted(() => ({ search: "", pathname: "/" }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(nav.search),
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: vi.fn() }),
}));

const ACTIVE = "underline";

describe("NavbarLink (shown while search params load)", () => {
  it("renders the genre link without the active style", () => {
    render(<NavbarLink title="Trending" param="fetchTrending" />);
    const link = screen.getByRole("link", { name: "Trending" });
    expect(link).toHaveAttribute("href", "/?genre=fetchTrending");
    expect(link).not.toHaveClass(ACTIVE);
  });
});

describe("NavbarItem", () => {
  beforeEach(() => {
    nav.search = "";
    nav.pathname = "/";
  });

  it("marks the fallback item active on the home page with no genre", () => {
    render(<NavbarItem title="Trending" param="fetchTrending" fallback />);
    expect(screen.getByRole("link", { name: "Trending" })).toHaveClass(ACTIVE);
  });

  it("marks the item that matches the genre param active", () => {
    nav.search = "genre=fetchPopular";
    render(
      <>
        <NavbarItem title="Trending" param="fetchTrending" fallback />
        <NavbarItem title="Popular" param="fetchPopular" />
      </>,
    );
    expect(screen.getByRole("link", { name: "Popular" })).toHaveClass(ACTIVE);
    expect(screen.getByRole("link", { name: "Trending" })).not.toHaveClass(
      ACTIVE,
    );
  });

  it("marks nothing active on other pages", () => {
    nav.pathname = "/about";
    render(<NavbarItem title="Trending" param="fetchTrending" fallback />);
    expect(screen.getByRole("link", { name: "Trending" })).not.toHaveClass(
      ACTIVE,
    );
  });
});

describe("Navbar", () => {
  it("shows both genre links and the search box", () => {
    render(<Navbar />);
    expect(screen.getByRole("link", { name: "Trending" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Popular" })).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });
});

import { Link } from "@tanstack/react-router";

import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/drawings", label: "Drawing Pages" },
  { to: "/artwork", label: "My Artwork" },
  { to: "/about", label: "About" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link to="/" className="mr-auto flex min-w-0 items-center gap-2.5">
          <Logo className="size-9 shrink-0" />
          <span className="truncate font-display text-lg font-semibold sm:text-xl">
            Creative Colouring Book
          </span>
        </Link>
        <ThemeToggle className="order-2 shrink-0 md:order-3" />
        <nav
          aria-label="Main"
          className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto px-1 md:order-2 md:w-auto"
        >
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-sm text-muted-foreground">
      Creative Colouring Book — made for young artists. Your pictures stay on this device.
    </footer>
  );
}

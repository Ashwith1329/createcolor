import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { STORAGE_KEYS } from "@/lib/colouring/storage";

export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, next ? "dark" : "light");
    } catch {
      // Theme still changes for this visit when storage is blocked.
    }
    setDark(next);
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      {...(className ? { className } : {})}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

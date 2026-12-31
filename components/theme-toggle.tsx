"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export const THEME_STORAGE_KEY = "shighush-theme";

/**
 * Runs before hydration (inlined in the root layout) so the persisted or
 * system theme is applied on first paint — no flash, no mismatch.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var dark=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",dark);}catch(e){}})();`;

function currentDark() {
  return document.documentElement.classList.contains("dark");
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  // Follow the OS while the user has not made an explicit choice.
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onMedia = (event: MediaQueryListEvent) => {
    if (localStorage.getItem(THEME_STORAGE_KEY)) return;
    document.documentElement.classList.toggle("dark", event.matches);
  };
  media.addEventListener("change", onMedia);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onMedia);
  };
}

export function ThemeToggle({ className }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, currentDark, () => false);

  function toggle() {
    const next = !currentDark();
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // Private mode etc.: the toggle still works for this session.
    }
  }

  return (
    <button
      type="button"
      aria-label={dark ? "লাইট মোড চালু করুন" : "ডার্ক মোড চালু করুন"}
      aria-pressed={dark}
      onClick={toggle}
      className={cn(
        "grid size-11 shrink-0 cursor-pointer place-items-center border-2 border-foreground bg-background shadow-hard-sm transition hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-muted hover:shadow-none",
        className,
      )}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

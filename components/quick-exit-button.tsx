"use client";

import { LogOut } from "lucide-react";

/**
 * Quick exit replaces the current history entry, so the back button does
 * not return to this page. (It cannot erase earlier history — the safety
 * page says so honestly.)
 */
export function QuickExitButton() {
  return (
    <button
      className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 border-2 border-border bg-background px-3.5 py-2 text-xs font-bold text-muted-foreground shadow-hard-sm transition-all hover:border-foreground hover:text-foreground"
      onClick={() => window.location.replace("https://www.google.com")}
      type="button"
    >
      <LogOut className="size-3.5" />
      <span>দ্রুত প্রস্থান (Exit)</span>
    </button>
  );
}

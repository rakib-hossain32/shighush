"use client";

import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Quick exit replaces the current history entry, so the back button does
 * not return to this page. (It cannot erase earlier history — the safety
 * page says so honestly.)
 */
export function QuickExitButton() {
  return (
    <Button
      type="button"
      variant="outline"
      className="text-xs text-muted-foreground hover:text-foreground"
      onClick={() => window.location.replace("https://www.google.com")}
    >
      <LogOut className="size-3.5" />
      <span>দ্রুত প্রস্থান (Exit)</span>
    </Button>
  );
}

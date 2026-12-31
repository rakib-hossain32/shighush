"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import {
  X,
  Menu,
  FileText,
  Building2,
  MapPin,
  BarChart3,
  KeyRound,
  HelpCircle,
  ShieldCheck,
  Scale,
  ArrowUpRight,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/brand-logo";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { navLinks, secondaryLinks, isRouteActive } from "@/lib/navigation";

const navIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "/reports": FileText,
  "/institutions": Building2,
  "/people": Users,
  "/map": MapPin,
  "/statistics": BarChart3,
  "/track": KeyRound,
  "/methodology": HelpCircle,
};

// The people directory sits beside reports/institutions in the main nav.
const mobileLinks = [
  ...navLinks.slice(0, 2),
  { label: "ব্যক্তি", href: "/people" },
  ...navLinks.slice(2),
];

function NavSectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 px-2 text-[13px] font-bold tracking-wider text-muted-foreground uppercase">
      {children}
    </div>
  );
}

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Close menu on route change (adjust state during render, per React docs).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  // Scroll lock, focus trap, Escape, and focus return to the trigger.
  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const drawer = drawerRef.current;
    const trigger = triggerRef.current;
    const focusables = () =>
      drawer
        ? Array.from(
            drawer.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled])',
            ),
          )
        : [];
    focusables()[0]?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      trigger?.focus();
    };
  }, [open]);

  return (
    <div className="min-[961px]:hidden">
      {/* Trigger Button */}
      <Button
        aria-controls="mobile-navigation-drawer"
        aria-expanded={open}
        aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
        onClick={() => setOpen(!open)}
        ref={triggerRef}
        size="icon"
        type="button"
        variant="outline"
      >
        {open ? (
          <X aria-hidden="true" className="size-5" />
        ) : (
          <Menu aria-hidden="true" className="size-5" />
        )}
      </Button>

      {/* Drawer Portal */}
      {open &&
        createPortal(
          <div
            ref={drawerRef}
            id="mobile-navigation-drawer"
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="মোবাইল নেভিগেশন মেনু"
          >
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />

            {/* Slide-in Drawer */}
            <div className="relative z-10 flex h-full w-full max-w-[340px] flex-col border-l-2 border-foreground bg-background shadow-hard-lg sm:max-w-[380px] animate-in slide-in-from-right duration-200">
              {/* Drawer Header */}
              <div className="flex h-18 shrink-0 items-center justify-between border-b border-border px-5">
                <BrandLogo
                  markClassName="h-8 w-7.5"
                  onClick={() => setOpen(false)}
                  textClassName="text-2xl"
                />

                <Button
                  aria-label="মেনু বন্ধ করুন"
                  onClick={() => setOpen(false)}
                  size="icon"
                  type="button"
                  variant="outline"
                >
                  <X aria-hidden="true" className="size-4.5" />
                </Button>
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-4 py-5">
                {/* Main Navigation Links */}
                <NavSectionLabel>প্রধান মেনু</NavSectionLabel>
                <div className="flex flex-col gap-1">
                  {mobileLinks.map((link) => {
                    const active = isRouteActive(pathname, link.href);
                    const Icon = navIcons[link.href] || FileText;

                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex min-h-11 items-center justify-between px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-primary/10 text-primary font-semibold border-l-4 border-primary"
                            : "text-foreground/80 hover:bg-muted hover:text-foreground",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Icon
                            className={cn(
                              "size-4.5 transition-colors",
                              active
                                ? "text-primary"
                                : "text-muted-foreground group-hover:text-foreground",
                            )}
                          />
                          <span>{link.label}</span>
                        </div>

                        {active && <Badge variant="secondary">সক্রিয়</Badge>}
                      </Link>
                    );
                  })}
                </div>

                {/* Separator */}
                <Separator className="my-5" />

                {/* Primary Action Buttons */}
                <div>
                  <Button asChild className="w-full" size="lg">
                    <Link href="/report/new" onClick={() => setOpen(false)}>
                      <span>অভিযোগ জানান</span>
                      <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </Button>
                </div>

                {/* Safety & Appeal Section */}
                <div className="mt-6">
                  <NavSectionLabel>নিরাপত্তা ও সহায়তা</NavSectionLabel>
                  <div className="flex flex-col gap-1">
                    {secondaryLinks.map((link) => {
                      const active = isRouteActive(pathname, link.href);
                      const Icon =
                        link.href === "/safety" ? ShieldCheck : Scale;

                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-11 items-center gap-3 px-3 py-2 text-sm font-medium transition-colors",
                            active
                              ? "bg-muted text-primary font-semibold"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          <Icon className="size-4" />
                          <span>{link.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="border-t border-border bg-muted/40 p-4 text-center text-xs text-muted-foreground">
                <p className="leading-relaxed">
                  শিবচরের নাগরিক নথি ও স্বচ্ছতা পোর্টাল
                </p>
                <p className="mt-0.5 text-[13px] opacity-75">
                  গোপনীয়তা ও নির্ভুলতা নিশ্চিত করে পরিচালিত
                </p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

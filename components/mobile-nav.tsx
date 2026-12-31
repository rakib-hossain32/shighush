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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { navLinks, secondaryLinks, isRouteActive } from "@/lib/navigation";

const navIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "/reports": FileText,
  "/institutions": Building2,
  "/map": MapPin,
  "/statistics": BarChart3,
  "/track": KeyRound,
  "/methodology": HelpCircle,
};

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
      <button
        ref={triggerRef}
        type="button"
        aria-controls="mobile-navigation-drawer"
        aria-expanded={open}
        aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
        onClick={() => setOpen(!open)}
        className="grid size-11 place-items-center border-2 border-foreground bg-background shadow-hard-sm transition hover:bg-muted cursor-pointer"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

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
            <div className="relative z-10 flex h-full w-full max-w-[340px] flex-col border-l border-border bg-background shadow-2xl sm:max-w-[380px] animate-in slide-in-from-right duration-200">
              {/* Drawer Header */}
              <div className="flex h-18 shrink-0 items-center justify-between border-b border-border px-5">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 40 44"
                    className="h-8 w-7.5 text-foreground"
                  >
                    <path d="M3 3h27v28H18L7 41V31H3V3Z" fill="currentColor" />
                    <path
                      d="M11 11h12v3H11zm0 7h9v3h-9z"
                      fill="var(--background)"
                    />
                    <path d="M30 3h7v20h-7z" fill="var(--primary)" />
                  </svg>
                  <span className="font-manrope text-2xl font-extrabold leading-none tracking-[-1.5px]">
                    shighush<span className="text-primary">.</span>
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="মেনু বন্ধ করুন"
                  className="grid size-11 place-items-center border-2 border-foreground bg-background shadow-hard-sm transition hover:bg-muted cursor-pointer"
                >
                  <X className="size-4.5" />
                </button>
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-4 py-5">
                {/* Main Navigation Links */}
                <div className="mb-2 px-2 text-[13px] font-bold uppercase tracking-wider text-muted-foreground">
                  প্রধান মেনু
                </div>
                <div className="flex flex-col gap-1">
                  {navLinks.map((link) => {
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

                        {active && (
                          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-semibold text-primary">
                            সক্রিয়
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>

                {/* Separator */}
                <div className="my-5 border-t border-border" />

                {/* Primary Action Buttons */}
                <div className="">
                  <Link
                    href="/report/new"
                    onClick={() => setOpen(false)}
                    className="flex min-h-11 w-full items-center justify-center gap-2 border-2 border-foreground bg-primary py-3 text-sm font-bold text-primary-foreground shadow-hard-sm transition hover:bg-primary"
                  >
                    <span>অভিযোগ জানান</span>
                    <ArrowUpRight className="size-4" />
                  </Link>
                </div>

                {/* Safety & Appeal Section */}
                <div className="mt-6">
                  <div className="mb-2 px-2 text-[13px] font-bold uppercase tracking-wider text-muted-foreground">
                    নিরাপত্তা ও সহায়তা
                  </div>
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

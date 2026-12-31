"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useScroll } from "@/hooks/use-scroll";
import { BrandLogo } from "@/components/brand-logo";
import { MobileNav } from "@/components/mobile-nav";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { navLinks, isRouteActive } from "@/lib/navigation";

// The people directory sits beside reports/institutions in the main nav.
const headerLinks = [
  ...navLinks.slice(0, 2),
  { label: "ব্যক্তি", href: "/people" },
  ...navLinks.slice(2),
];

export function Header() {
  const pathname = usePathname();
  const scrolled = useScroll(10);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b-2 border-border bg-background/95 backdrop-blur-sm transition-all",
        scrolled && "shadow-xs",
      )}
    >
      <nav className="page-width flex min-h-[72px] items-center justify-between gap-3 min-[641px]:min-h-20 min-[961px]:min-h-[96px]">
        <BrandLogo
          markClassName="h-8 w-7.5 sm:h-9 sm:w-8.5 min-[961px]:h-10 min-[961px]:w-9"
          textClassName="text-2xl min-[641px]:text-3xl min-[961px]:text-4xl min-[961px]:tracking-[-2px]"
        />

        {/* Desktop Navigation with Active States */}
        <div className="hidden items-center gap-3 lg:gap-5 xl:gap-6 min-[961px]:flex">
          {headerLinks.map((link) => {
            const active = isRouteActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-2.5 text-[15px] font-medium transition-colors whitespace-nowrap",
                  active
                    ? "font-bold text-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2.5px] after:bg-primary"
                    : "text-foreground/80 hover:text-primary hover:after:absolute hover:after:bottom-0 hover:after:left-0 hover:after:right-0 hover:after:h-[2px] hover:after:bg-border",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Action Controls & Responsive Buttons */}
        <div className="flex items-center gap-2 sm:gap-3 min-[961px]:gap-4">
          <ThemeToggle />

          <Button
            asChild
            className="hidden min-[641px]:inline-flex"
          >
            <Link href="/report/new">
              <span>অভিযোগ জানান</span>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </Button>

          <MobileNav />
        </div>
      </nav>
    </header>
  );
}

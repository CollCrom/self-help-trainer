"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: string; // Material Symbols icon name
  promoted?: boolean;
};

const navItems: NavItem[] = [
  { href: "/", label: "Today", icon: "calendar_today" },
  { href: "/log", label: "Log", icon: "edit_note", promoted: true },
  { href: "/workouts", label: "Move", icon: "fitness_center" },
  { href: "/reading", label: "Read", icon: "menu_book" },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="glass-nav fixed bottom-0 left-0 right-0 z-50 rounded-t-[2rem] bg-surface/90 shadow-[0px_-8px_24px_rgba(49,46,41,0.04)]">
      <div className="mx-auto flex max-w-lg items-center justify-around px-4 pb-6 pt-2">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[44px] flex-col items-center justify-center transition-transform duration-300 active:scale-90",
                isActive
                  ? "bg-sunset-gradient text-white rounded-full p-3 -mt-1 shadow-lg shadow-primary/20"
                  : "px-3 py-2 text-on-surface-variant hover:text-primary",
                item.promoted && !isActive && "text-on-surface"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <span
                className="material-symbols-outlined text-2xl"
                style={
                  isActive ? { fontVariationSettings: "'FILL' 1" } : undefined
                }
                aria-hidden
              >
                {item.icon}
              </span>
              <span
                className={cn(
                  "font-headline text-[11px] font-semibold tracking-wide",
                  isActive && "sr-only",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
      {/* Safe area padding for notched devices */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}

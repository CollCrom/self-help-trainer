"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

interface CategorySectionProps {
  label: string;
  icon: string;
  accentVar: string;
  logged: number;
  total: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/**
 * Collapsible category section. Header uses per-category hard-coded accent color
 * passed as a CSS var (e.g. `--color-category-mental`). Chevron rotates 180° open,
 * content height animates 0 → auto via Framer Motion.
 */
export function CategorySection({
  label,
  icon,
  accentVar,
  logged,
  total,
  defaultOpen = true,
  children,
}: CategorySectionProps) {
  const [open, setOpen] = useState<boolean>(defaultOpen);
  const complete = logged === total && total > 0;

  return (
    <section className="flex flex-col gap-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="group flex items-center justify-between w-full"
        aria-expanded={open}
      >
        <span
          role="heading"
          aria-level={3}
          className="font-headline font-extrabold text-2xl tracking-tight flex items-center gap-2"
          style={{ color: `var(${accentVar})` }}
        >
          <span className="material-symbols-outlined" aria-hidden>
            {icon}
          </span>
          {label}
        </span>
        <div className="flex items-center gap-2">
          <span
            className={
              complete
                ? "font-headline text-xs font-bold text-secondary tabular-nums"
                : "font-headline text-xs text-on-surface-variant tabular-nums"
            }
          >
            {logged}/{total}
          </span>
          <span
            className={
              open
                ? "material-symbols-outlined p-2 rounded-full text-on-surface-variant transition-transform duration-[250ms] ease-out rotate-180"
                : "material-symbols-outlined p-2 rounded-full text-on-surface-variant transition-transform duration-[250ms] ease-out rotate-0"
            }
            aria-hidden
          >
            expand_more
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
            style={{ ["--card-accent" as string]: `var(${accentVar})` }}
          >
            <div className="flex flex-col gap-4">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

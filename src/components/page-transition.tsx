"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";

/**
 * Subtle slide-in on route change. Keyed by pathname so React remounts the
 * motion.div on navigation. No opacity animation — that was creating a brief
 * blank gap as the old content faded out and the new content faded in,
 * letting the cream background bleed through. Just a 4px slide-up over 150ms
 * keeps the new content fully visible from the first frame.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname}
      initial={{ y: 6 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </motion.div>
  );
}

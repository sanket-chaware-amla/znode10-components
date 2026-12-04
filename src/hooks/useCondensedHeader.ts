import { useEffect, useState, type RefObject } from "react";

/**
 * True once the page is scrolled and the header row has moved up to `threshold` px from the top of the window (the top bar plus the condensed
 * row: 50 + 40 by default). AddPageHeader then shows its one sticky row instead of the whole header.
 */
export function useCondensedHeader(row: RefObject<HTMLElement | null>, threshold = 90): boolean {
  const [condensed, setCondensed] = useState(false);
  useEffect(() => {
    const check = () => {
      const el = row.current;
      setCondensed(!!el && window.scrollY > 0 && el.getBoundingClientRect().bottom <= threshold);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [row, threshold]);
  return condensed;
}

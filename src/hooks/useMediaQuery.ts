import { useCallback, useSyncExternalStore } from "react";

/** True while the media query matches; false where there is no window. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === "undefined" || !window.matchMedia) return () => undefined;
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  const read = () => (typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(query).matches);
  return useSyncExternalStore(subscribe, read, () => false);
}

/** Phone width (the Admin's breakpoint). */
export const PHONE_QUERY = "(max-width: 767px)";

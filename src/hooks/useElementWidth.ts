import { useCallback, useRef, useState } from "react";

/**
 * The width of an element, kept current with a ResizeObserver. Returns a callback ref and the width (null until measured).
 * One observer per element; it is dropped when the element goes.
 */
export function useElementWidth<T extends HTMLElement = HTMLDivElement>(): [(el: T | null) => void, number | null] {
  const observer = useRef<ResizeObserver | null>(null);
  const [width, setWidth] = useState<number | null>(null);
  const ref = useCallback((el: T | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!el || typeof ResizeObserver === "undefined") return;
    const read = () => setWidth(Math.round(el.getBoundingClientRect().width));
    read();
    observer.current = new ResizeObserver(read);
    observer.current.observe(el);
  }, []);
  return [ref, width];
}

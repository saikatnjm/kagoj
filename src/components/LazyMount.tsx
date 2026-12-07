"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ToolSkeleton } from "./ui/feedback";

/**
 * Renders children only when they scroll near the viewport, so a tool's code (and its chunk download)
 * starts when the visitor gets there — not on page load. Keeps a placeholder of similar height so the
 * page doesn't jump. Anchor links (#id) to the section also trigger it.
 */
export default function LazyMount({ children, minHeight = 360, rootMargin = "500px 0px" }: { children: ReactNode; minHeight?: number; rootMargin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShow(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return (
    <div ref={ref} style={show ? undefined : { minHeight }}>
      {show ? children : <ToolSkeleton />}
    </div>
  );
}

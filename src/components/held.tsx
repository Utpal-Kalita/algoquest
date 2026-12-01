"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Renders a number that briefly holds a starlight wash when the server
 * returns a new value for it (the gate-board "changed and still lit" move).
 */
export function Held({ value, className }: { value: number | string; className?: string }) {
  const prev = useRef(value);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (prev.current !== value) {
      prev.current = value;
      setTick((t) => t + 1);
    }
  }, [value]);
  return (
    <span key={tick} className={cn("num px-0.5 -mx-0.5", tick > 0 && "held", className)}>
      {typeof value === "number" ? value.toLocaleString("en-IN") : value}
    </span>
  );
}

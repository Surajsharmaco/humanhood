"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "fade-up" | "peek-up" | "scale-in";
}

export function Reveal({
  children,
  className,
  delayMs = 0,
  variant = "fade-up",
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px 40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenClass =
    variant === "peek-up"
      ? "translate-y-6 opacity-0"
      : variant === "scale-in"
        ? "scale-95 translate-y-2 opacity-0"
        : "translate-y-4 opacity-0";

  const visibleClass =
    variant === "scale-in"
      ? "scale-100 translate-y-0 opacity-100"
      : "translate-y-0 opacity-100";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${Math.min(delayMs, 180)}ms` }}
      className={cn(
        "transition-all duration-300 ease-out",
        visible ? visibleClass : hiddenClass,
        className
      )}
    >
      {children}
    </div>
  );
}

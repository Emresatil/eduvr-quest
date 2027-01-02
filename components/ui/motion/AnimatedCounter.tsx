"use client";

import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

export function AnimatedCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (shouldReduceMotion) {
      return;
    }

    const controls = animate(0, value, {
      duration: 0.95,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, shouldReduceMotion]);

  const shown = shouldReduceMotion ? value : displayValue;

  return (
    <span>
      {shown}
      {suffix}
    </span>
  );
}

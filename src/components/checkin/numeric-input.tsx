"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface NumericInputProps {
  label: string;
  value: number | null;
  onChange: (next: number | null) => void;
  unit?: string;
  goal?: number;
  min?: number;
  max?: number;
  step?: number;
}

export function NumericInput({
  label,
  value,
  onChange,
  unit,
  goal,
  min = 0,
  max = 100,
  step = 1,
}: NumericInputProps) {
  const [display, setDisplay] = useState<number | null>(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const lastDisplayUpdate = useRef(0);

  useEffect(() => {
    setDisplay(value);
    if (inputRef.current) {
      inputRef.current.value = String(value ?? min);
    }
  }, [value, min]);

  const handleInput = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    const n = Number(el.value);
    if (!Number.isFinite(n)) return;
    const now = Date.now();
    if (now - lastDisplayUpdate.current > 200) {
      setDisplay(n);
      lastDisplayUpdate.current = now;
    }
  }, []);

  const handleCommit = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    const n = Number(el.value);
    if (!Number.isFinite(n)) return;
    setDisplay(n);
    lastDisplayUpdate.current = Date.now();
    onChangeRef.current(n);
  }, []);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.addEventListener("input", handleInput);
    el.addEventListener("change", handleCommit);
    return () => {
      el.removeEventListener("input", handleInput);
      el.removeEventListener("change", handleCommit);
    };
  }, [handleInput, handleCommit]);

  const sliderValue = display ?? min;
  const pct = Math.max(
    0,
    Math.min(100, ((sliderValue - min) / (max - min)) * 100),
  );

  return (
    <div
      className="bg-surface-container-lowest p-6 rounded-lg shadow-sunset-xs l-accent"
      style={{ ["--l-color" as string]: "var(--card-accent)" }}
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h4 className="font-body text-xl font-medium text-on-surface leading-snug">
            {label}
          </h4>
          {goal ? (
            <p className="mt-1 font-headline text-xs text-on-surface-variant">
              Goal: {goal}
              {unit ? ` ${unit}` : ""}
            </p>
          ) : null}
        </div>
        <div className="flex flex-none items-baseline gap-1">
          <span className="font-mono text-2xl font-semibold text-on-surface tabular-nums">
            {display === null ? "—" : display}
          </span>
          {unit && display !== null ? (
            <span className="font-headline text-sm text-on-surface-variant">
              {unit}
            </span>
          ) : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="range"
        aria-label={label}
        defaultValue={sliderValue}
        min={min}
        max={max}
        step={step}
        className="checkin-range"
        style={{
          ["--checkin-range-fill" as string]: `${pct}%`,
        }}
      />
    </div>
  );
}

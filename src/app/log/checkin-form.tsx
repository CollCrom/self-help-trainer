"use client";

import { useMemo, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CategorySection } from "@/components/checkin/category-section";
import { DashedNotes } from "@/components/checkin/dashed-notes";
import { HabitToggle } from "@/components/checkin/habit-toggle";
import { NumericInput } from "@/components/checkin/numeric-input";
import { ScaleRating } from "@/components/checkin/scale-rating";
import {
  CATEGORIES,
  type CheckinFormData,
  type CheckinField,
  EMPTY_CHECKIN,
  countLogged,
  isFieldLogged,
} from "@/lib/checkin-types";
import { getTodayQuote } from "@/lib/inspiration";
import { upsertCheckin, type SaveResult } from "./actions";

interface CheckinFormProps {
  date: string; // YYYY-MM-DD — the date the page was rendered for
  initialData: CheckinFormData | null;
}

export function CheckinForm({ date, initialData }: CheckinFormProps) {
  const [data, setData] = useState<CheckinFormData>(
    () => initialData ?? { ...EMPTY_CHECKIN },
  );
  const [status, setStatus] = useState<
    | { kind: "idle" }
    | { kind: "saving" }
    | { kind: "success" }
    | { kind: "error"; message: string }
  >({ kind: "idle" });
  const [, startTransition] = useTransition();

  const loggedTotal = useMemo(() => countLogged(data), [data]);

  function set<K extends keyof CheckinFormData>(
    key: K,
    value: CheckinFormData[K],
  ) {
    setData((prev) => ({ ...prev, [key]: value }));
    // Clear any prior error/success when user edits again.
    if (status.kind !== "idle" && status.kind !== "saving") {
      setStatus({ kind: "idle" });
    }
  }

  function handleSave() {
    setStatus({ kind: "saving" });
    const clientNowIso = new Date().toISOString();
    startTransition(async () => {
      let result: SaveResult;
      try {
        result = await upsertCheckin(date, data, clientNowIso);
      } catch (err) {
        console.error(err);
        result = {
          ok: false,
          error: "Failed to save. Your changes are still here — try again.",
        };
      }
      if (result.ok) {
        setStatus({ kind: "success" });
        // Auto-clear the success state after a moment so the button returns to idle.
        setTimeout(() => {
          setStatus((s) => (s.kind === "success" ? { kind: "idle" } : s));
        }, 1800);
      } else {
        setStatus({ kind: "error", message: result.error });
      }
    });
  }

  const saving = status.kind === "saving";

  const quote = getTodayQuote();
  const caption =
    loggedTotal === 0
      ? "A quiet page, waiting for today."
      : loggedTotal === 12
        ? "A full day, logged."
        : `${loggedTotal} of 12 so far.`;

  return (
    <div className="flex flex-col gap-8">
      {/* Daily-rotating inspiration hero — same pattern as the dashboard */}
      <header className="mb-2">
        <h1 className="font-body italic text-4xl md:text-5xl leading-tight text-on-surface">
          {quote.prefix}
          <span className="text-primary underline decoration-primary-container decoration-4 underline-offset-8">
            {quote.emphasis}
          </span>
          {quote.suffix}
        </h1>
        <p className="mt-3 font-headline text-sm font-semibold tracking-wide text-on-surface-variant">
          — {quote.author}
        </p>
        <p className="mt-4 font-body italic text-base text-on-surface-variant">
          {caption}
        </p>
      </header>

      {/* Category sections */}
      {CATEGORIES.map((cat) => {
        const visibleFields = cat.fields.filter(
          (f) => !f.conditionalOn || Boolean(data[f.conditionalOn as keyof CheckinFormData]),
        );
        const trackableFields = visibleFields.filter((f) => f.type !== "dashed");
        const loggedInCat = trackableFields.filter((f) =>
          isFieldLogged(f.key as keyof CheckinFormData, data),
        ).length;
        const total = trackableFields.length;
        const allComplete = total > 0 && loggedInCat === total;

        return (
          <CategorySection
            key={cat.id}
            label={cat.label}
            icon={cat.icon}
            accentVar={cat.accentVar}
            logged={loggedInCat}
            total={total}
            defaultOpen={!allComplete}
          >
            {visibleFields.map((f) => renderField(f, data, set))}
          </CategorySection>
        );
      })}

      {/* Error banner */}
      <AnimatePresence>
        {status.kind === "error" ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-lg border border-error/40 bg-error-container/20 p-4 text-sm font-body text-on-error-container"
            role="alert"
          >
            {status.message}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Save button — sunset gradient pill */}
      <div className="flex justify-center pt-4">
        <motion.button
          type="button"
          onClick={handleSave}
          disabled={saving}
          whileTap={{ scale: 0.95 }}
          className="group relative inline-flex items-center gap-3 px-12 py-5 bg-sunset-gradient text-white font-headline font-extrabold text-xl rounded-full shadow-lg disabled:opacity-70 transition-all"
        >
          <span>
            {status.kind === "success"
              ? "Saved"
              : saving
                ? "Saving..."
                : "Save check-in"}
          </span>
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden
          >
            {status.kind === "success" ? "check_circle" : "auto_awesome"}
          </span>
          {status.kind === "success" ? (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, type: "spring" }}
              className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-secondary-container"
              aria-hidden
            />
          ) : null}
        </motion.button>
      </div>
    </div>
  );
}

function renderField(
  f: CheckinField,
  data: CheckinFormData,
  set: <K extends keyof CheckinFormData>(
    key: K,
    value: CheckinFormData[K],
  ) => void,
) {
  const key = f.key as keyof CheckinFormData;
  switch (f.type) {
    case "toggle":
      return (
        <HabitToggle
          key={f.key}
          label={f.label}
          value={Boolean(data[key])}
          onChange={(v) => set(key, v as CheckinFormData[typeof key])}
        />
      );
    case "progress":
      return (
        <NumericInput
          key={f.key}
          label={f.label}
          value={(data[key] as number | null) ?? null}
          onChange={(v) => set(key, v as CheckinFormData[typeof key])}
          unit={f.unit}
          goal={f.goal}
          min={f.min}
          max={f.max}
          step={f.step}
        />
      );
    case "rating":
      return (
        <ScaleRating
          key={f.key}
          label={f.label}
          value={(data[key] as number | null) ?? null}
          onChange={(v) => set(key, v as CheckinFormData[typeof key])}
          min={f.min}
          max={f.max}
        />
      );
    case "dashed":
      return (
        <DashedNotes
          key={f.key}
          label={f.label}
          value={(data[key] as string) ?? ""}
          onChange={(v) => set(key, v as CheckinFormData[typeof key])}
        />
      );
    default:
      return null;
  }
}

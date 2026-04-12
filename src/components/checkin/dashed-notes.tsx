"use client";

import { useState } from "react";

interface DashedNotesProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}

export function DashedNotes({
  label,
  value,
  onChange,
  placeholder = "Add a few words about your day...",
}: DashedNotesProps) {
  const [editing, setEditing] = useState<boolean>(value.trim().length > 0);

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="w-full bg-surface-container-lowest p-8 rounded-lg shadow-sunset-xs border-2 border-dashed border-outline-variant/30 l-accent flex flex-col items-center justify-center text-center gap-4 hover:border-outline-variant/50 active:scale-[0.99] transition-all"
        style={{ ["--l-color" as string]: "var(--card-accent)" }}
      >
        <span
          className="material-symbols-outlined text-4xl text-on-surface-variant"
          aria-hidden
        >
          draw
        </span>
        <p className="font-body text-lg italic text-on-surface-variant">
          {label}
        </p>
        <span className="px-6 py-2 rounded-full bg-surface-container text-on-surface font-headline font-bold text-sm">
          Add Note
        </span>
      </button>
    );
  }

  return (
    <div className="relative">
      <textarea
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => {
          if (value.trim().length === 0) setEditing(false);
        }}
        rows={4}
        placeholder={placeholder}
        className="w-full bg-surface-container-lowest rounded-lg p-6 shadow-sunset-xs font-body text-xl italic text-on-surface placeholder:text-outline-variant focus:outline-none transition-all resize-none"
      />
      <span
        className="material-symbols-outlined absolute bottom-6 right-6 text-primary opacity-30 pointer-events-none"
        aria-hidden
      >
        edit_note
      </span>
    </div>
  );
}

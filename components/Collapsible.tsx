"use client";

import { useState } from "react";

type Props = {
  header: React.ReactNode; // always visible, clicking it opens/closes
  actions?: React.ReactNode; // buttons to the right of the header (not part of the toggle)
  children: React.ReactNode; // shown when open
};

// Client component: needs useState to remember if it is open
export default function Collapsible({ header, actions, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`rounded-2xl border bg-white shadow-sm transition ${
        open ? "border-indigo-300" : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-center gap-3 p-4">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          {header}
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden
            className={`ml-auto h-5 w-5 shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
              clipRule="evenodd"
            />
          </svg>
        </button>
        {actions}
      </div>
      {open && <div className="rounded-b-2xl border-t border-slate-200 bg-slate-50 px-4 py-2">{children}</div>}
    </div>
  );
}

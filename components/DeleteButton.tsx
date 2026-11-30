"use client";

import { useActionState, useEffect, useState } from "react";
import type { FormState } from "@/lib/types";
import { dangerButtonClass } from "./ui";

type Props = {
  // A server action with its ids already bound, e.g. deleteProgram.bind(null, programId)
  action: () => Promise<FormState>;
  confirmText: string;
  label?: string;
  // When set, deleting isn't possible: clicking the button shows this message instead
  // (e.g. a trainer who still has clients)
  blockedReason?: string;
};

// Client component: asks "Are you sure?" with confirm() in the browser, and shows the server's error
export default function DeleteButton({ action, confirmText, label = "Delete", blockedReason }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [showBlocked, setShowBlocked] = useState(false);

  // The popup hides itself after 4 seconds
  useEffect(() => {
    if (!showBlocked) return;
    const timer = setTimeout(() => setShowBlocked(false), 4000);
    return () => clearTimeout(timer);
  }, [showBlocked]);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (blockedReason) {
          e.preventDefault();
          setShowBlocked(true);
        } else if (!confirm(confirmText)) {
          e.preventDefault();
        }
      }}
      className="relative inline-block text-right"
    >
      <button
        type="submit"
        disabled={pending}
        title={blockedReason}
        // Hide the popup again when the user clicks somewhere else
        onBlur={() => setShowBlocked(false)}
        className={`${dangerButtonClass} ${blockedReason ? "opacity-60" : ""}`}
      >
        {pending ? "Deleting..." : label}
      </button>
      {/* Floating popup (absolute), so it doesn't push the rest of the page around */}
      {showBlocked && blockedReason && (
        <p
          role="alert"
          className="absolute right-0 top-full z-20 mt-2 w-max max-w-56 rounded-lg bg-slate-900 px-3 py-2 text-left text-xs font-medium leading-snug text-white shadow-lg"
        >
          {blockedReason}
        </p>
      )}
      {state?.error && <p className="mt-1 max-w-56 text-xs text-red-600">{state.error}</p>}
    </form>
  );
}

"use client";

import { useActionState, useState } from "react";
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
      className="inline-block text-right"
    >
      <button
        type="submit"
        disabled={pending}
        title={blockedReason}
        className={`${dangerButtonClass} ${blockedReason ? "opacity-60" : ""}`}
      >
        {pending ? "Deleting..." : label}
      </button>
      {showBlocked && blockedReason && (
        <p role="alert" className="mt-1.5 max-w-60 rounded-lg bg-amber-50 px-2.5 py-1.5 text-left text-xs text-amber-800 ring-1 ring-inset ring-amber-200">
          {blockedReason}
        </p>
      )}
      {state?.error && <p className="mt-1 max-w-56 text-xs text-red-600">{state.error}</p>}
    </form>
  );
}

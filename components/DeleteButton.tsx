"use client";

import { useActionState } from "react";
import type { FormState } from "@/lib/types";
import { dangerButtonClass } from "./ui";

type Props = {
  // A server action with its ids already bound, e.g. deleteProgram.bind(null, programId)
  action: () => Promise<FormState>;
  confirmText: string;
  label?: string;
  disabledReason?: string; // when set, the button is disabled and this is shown on hover
};

// Client component: asks "Are you sure?" with confirm() in the browser, and shows the server's error
export default function DeleteButton({ action, confirmText, label = "Delete", disabledReason }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm(confirmText)) e.preventDefault();
      }}
      className="inline-block text-right"
    >
      <span title={disabledReason}>
        <button type="submit" disabled={pending || !!disabledReason} className={dangerButtonClass}>
          {pending ? "Deleting..." : label}
        </button>
      </span>
      {state?.error && <p className="mt-1 max-w-56 text-xs text-red-400">{state.error}</p>}
    </form>
  );
}

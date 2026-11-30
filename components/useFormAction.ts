"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { FormState } from "@/lib/types";
import { useCloseDialog } from "./EditDialog";

export type FormAction = (state: FormState, formData: FormData) => Promise<FormState>;

// Wraps useActionState so the form keeps what the user typed when the server returns an error.
//
// Why: when a server action is passed to <form action={...}>, React clears the whole form after
// every submit – also when it failed. Here we submit from onSubmit instead, so nothing is cleared.
// After a success we clear the form ourselves (resetOnSuccess), and a form inside an EditDialog
// closes the dialog.
export function useFormAction(action: FormAction, { resetOnSuccess = false } = {}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const closeDialog = useCloseDialog();

  useEffect(() => {
    if (!state?.success) return;
    if (resetOnSuccess) formRef.current?.reset();
    closeDialog?.();
  }, [state, resetOnSuccess, closeDialog]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return { state, pending, formProps: { ref: formRef, onSubmit } };
}

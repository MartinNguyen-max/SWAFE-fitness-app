"use client";

import { createUser } from "@/lib/actions";
import { LIMITS } from "@/lib/validation";
import { buttonClass, Field, FormMessage, inputClass } from "./ui";
import { useFormAction } from "./useFormAction";
import { UserNameEmailFields } from "./UserFields";

// Used by the manager (creates trainers) and the trainer (creates clients).
// The server action decides the account type from the logged-in user's role.
export default function CreateUserForm({
  buttonText,
  emailPlaceholder,
}: {
  buttonText: string;
  emailPlaceholder?: string;
}) {
  // On an error the fields keep their values. After a success the form is cleared for the next user.
  const { state, pending, formProps } = useFormAction(createUser, { resetOnSuccess: true });

  return (
    <form {...formProps} className="space-y-4">
      <UserNameEmailFields emailPlaceholder={emailPlaceholder} />
      <Field label={`Password (at least ${LIMITS.passwordMin} characters)`}>
        <input
          name="password"
          type="password"
          required
          minLength={LIMITS.passwordMin}
          maxLength={LIMITS.passwordMax}
          autoComplete="new-password"
          className={inputClass}
        />
      </Field>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Creating..." : buttonText}
      </button>
    </form>
  );
}

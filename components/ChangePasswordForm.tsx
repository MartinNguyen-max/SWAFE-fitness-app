"use client";

import { changePassword } from "@/lib/actions";
import { LIMITS } from "@/lib/validation";
import { buttonClass, Field, FormMessage, inputClass } from "./ui";
import { useFormAction } from "./useFormAction";

export default function ChangePasswordForm() {
  // The fields are cleared after a success, so the passwords don't stay on screen
  const { state, pending, formProps } = useFormAction(changePassword, { resetOnSuccess: true });

  return (
    <form {...formProps} className="space-y-4">
      <Field label="Current password">
        <input name="oldPassword" type="password" required autoComplete="current-password" className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`New password (min. ${LIMITS.passwordMin})`}>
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
        <Field label="Repeat new password">
          <input
            name="confirmPassword"
            type="password"
            required
            minLength={LIMITS.passwordMin}
            maxLength={LIMITS.passwordMax}
            autoComplete="new-password"
            className={inputClass}
          />
        </Field>
      </div>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}

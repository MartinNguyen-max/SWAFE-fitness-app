"use client";

import { login } from "@/lib/actions";
import { buttonClass, Field, FormMessage, inputClass } from "./ui";
import { useFormAction } from "./useFormAction";

export default function LoginForm() {
  // Keeps the email and password in the fields when the login fails
  const { state, pending, formProps } = useFormAction(login);

  return (
    <form {...formProps} className="space-y-4">
      <Field label="Email">
        <input name="email" type="email" required autoComplete="username" className={inputClass} />
      </Field>
      <Field label="Password">
        <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </Field>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${buttonClass} w-full`}>
        {pending ? "Logging in..." : "Log in"}
      </button>
    </form>
  );
}

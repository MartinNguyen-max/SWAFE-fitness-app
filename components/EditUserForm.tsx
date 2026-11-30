"use client";

import type { User } from "@/lib/types";
import { buttonClass, FormMessage } from "./ui";
import { type FormAction, useFormAction } from "./useFormAction";
import { UserNameEmailFields } from "./UserFields";

// Edit name and email. Used inside an EditDialog; the dialog closes after saving.
// `action` is updateUser bound to the user's id.
export default function EditUserForm({ user, action }: { user: User; action: FormAction }) {
  const { state, pending, formProps } = useFormAction(action);

  return (
    <form {...formProps} className="space-y-4">
      <UserNameEmailFields user={user} />
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}

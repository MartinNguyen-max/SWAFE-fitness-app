import type { User } from "@/lib/types";
import { EMAIL_PATTERN, LIMITS } from "@/lib/validation";
import { Field, inputClass } from "./ui";

// First name, last name and email – shared by the create and edit user forms
export function UserNameEmailFields({ user, emailPlaceholder }: { user?: User; emailPlaceholder?: string }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name">
          <input
            name="firstName"
            required
            maxLength={LIMITS.firstName}
            defaultValue={user?.firstName}
            autoComplete="off"
            className={inputClass}
          />
        </Field>
        <Field label="Last name">
          <input
            name="lastName"
            required
            maxLength={LIMITS.lastName}
            defaultValue={user?.lastName}
            autoComplete="off"
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="Email">
        <input
          name="email"
          type="email"
          required
          maxLength={LIMITS.email}
          pattern={EMAIL_PATTERN}
          title="An email like name@example.com"
          placeholder={emailPlaceholder}
          defaultValue={user?.email}
          autoComplete="off"
          className={inputClass}
        />
      </Field>
    </>
  );
}

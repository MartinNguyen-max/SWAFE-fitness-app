"use client";

import type { User, WorkoutProgram } from "@/lib/types";
import { LIMITS } from "@/lib/validation";
import { buttonClass, Field, FormMessage, inputClass } from "./ui";
import { type FormAction, useFormAction } from "./useFormAction";

type Props = {
  action: FormAction; // createProgram, or updateProgram bound to the program's id
  clients: User[];
  program?: WorkoutProgram; // when editing: the current values
  defaultClientId?: number; // e.g. when coming from a client's page
  submitText: string;
};

// Used for both "new program" and "edit program"
export default function ProgramForm({ action, clients, program, defaultClientId, submitText }: Props) {
  const { state, pending, formProps } = useFormAction(action);
  const selectedClient = program?.clientId ?? defaultClientId;

  return (
    <form {...formProps} className="space-y-4">
      <Field label="Client">
        <select
          name="clientId"
          required
          defaultValue={clients.some((c) => c.userId === selectedClient) ? selectedClient : ""}
          className={inputClass}
        >
          <option value="" disabled>
            Choose a client
          </option>
          {clients.map((client) => (
            <option key={client.userId} value={client.userId}>
              {client.firstName} {client.lastName} ({client.email})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Program name">
        <input
          name="name"
          required
          maxLength={LIMITS.programName}
          defaultValue={program?.name ?? ""}
          placeholder="e.g. Strength – week 1"
          className={inputClass}
        />
      </Field>
      <Field label="Description (optional)">
        <textarea
          name="description"
          rows={3}
          maxLength={LIMITS.description}
          defaultValue={program?.description ?? ""}
          className={inputClass}
        />
      </Field>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : submitText}
      </button>
    </form>
  );
}

"use client";

import { useState } from "react";
import type { Exercise } from "@/lib/types";
import { LIMITS } from "@/lib/validation";
import { buttonClass, Field, FormMessage, inputClass } from "./ui";
import { type FormAction, useFormAction } from "./useFormAction";

type Measure = "reps" | "time";

const measures: { value: Measure; label: string }[] = [
  { value: "reps", label: "Repetitions" },
  { value: "time", label: "Time" },
];

type Props = {
  action: FormAction; // addExercise or updateExercise, with the ids bound
  exercise?: Exercise; // when editing: the current values
  submitText: string;
};

// Used for both "add exercise" (form is cleared after a success) and "edit exercise" (in a dialog)
export default function ExerciseForm({ action, exercise, submitText }: Props) {
  const { state, pending, formProps } = useFormAction(action, { resetOnSuccess: !exercise });
  // An exercise is measured in either repetitions or time. Only the chosen input is shown.
  const [measure, setMeasure] = useState<Measure>(exercise?.time ? "time" : "reps");

  return (
    <form {...formProps} className="space-y-4">
      <Field label="Exercise name">
        <input
          name="name"
          required
          maxLength={LIMITS.exerciseName}
          defaultValue={exercise?.name ?? ""}
          placeholder="e.g. Squats"
          className={inputClass}
        />
      </Field>
      <Field label="Description">
        <textarea
          name="description"
          required
          rows={3}
          maxLength={LIMITS.description}
          defaultValue={exercise?.description ?? ""}
          placeholder="How to do the exercise"
          className={inputClass}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Sets">
          <input
            name="sets"
            type="number"
            min={1}
            max={LIMITS.setsMax}
            step={1}
            required
            defaultValue={exercise?.sets ?? ""}
            placeholder="3"
            className={inputClass}
          />
        </Field>

        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-slate-700">Measured in</span>
          {/* Two toggle buttons instead of a dropdown, so the choice is visible at a glance */}
          <div className="flex rounded-lg border border-slate-300 bg-slate-100 p-1" role="radiogroup">
            {measures.map((m) => (
              <button
                key={m.value}
                type="button"
                role="radio"
                aria-checked={measure === m.value}
                onClick={() => setMeasure(m.value)}
                className={`flex-1 rounded-md px-2 py-1.5 text-sm font-medium transition ${
                  measure === m.value ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <input type="hidden" name="type" value={measure} />
        </div>

        {measure === "reps" ? (
          <Field label="Repetitions per set">
            <input
              name="repetitions"
              type="number"
              min={1}
              max={LIMITS.repsMax}
              step={1}
              required
              defaultValue={exercise?.repetitions || ""}
              placeholder="10"
              className={inputClass}
            />
          </Field>
        ) : (
          <Field label="Time per set">
            <input
              name="time"
              required
              maxLength={LIMITS.time}
              pattern=".*[0-9].*"
              title='A time with a number, e.g. "30 sec"'
              defaultValue={exercise?.time ?? ""}
              placeholder="e.g. 30 sec"
              className={inputClass}
            />
          </Field>
        )}
      </div>

      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Saving..." : submitText}
      </button>
    </form>
  );
}

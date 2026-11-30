"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

// Lets a form inside the dialog close it (used by useFormAction after a successful save)
const CloseDialogContext = createContext<(() => void) | null>(null);

export function useCloseDialog() {
  return useContext(CloseDialogContext);
}

type Props = {
  title: string;
  buttonLabel?: string;
  children: React.ReactNode; // the edit form
};

// Client component: a button that opens a popup (native <dialog>) with a form.
// The form is only rendered while the dialog is open, so it always starts with the current values.
export default function EditDialog({ title, buttonLabel = "Edit", children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) dialogRef.current?.showModal();
  }, [open]);

  const close = () => dialogRef.current?.close(); // fires onClose below (also when Esc is pressed)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
      >
        {buttonLabel}
      </button>
      <dialog
        ref={dialogRef}
        onClose={() => setOpen(false)}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-slate-200 bg-white p-0 text-left text-slate-800 shadow-xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm"
      >
        {open && (
          <div className="p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>
            <CloseDialogContext.Provider value={close}>{children}</CloseDialogContext.Provider>
          </div>
        )}
      </dialog>
    </>
  );
}

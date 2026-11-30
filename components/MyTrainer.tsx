import { apiFetch } from "@/lib/api";
import type { User } from "@/lib/types";
import { Avatar } from "./ui";

// Server component for clients: "Your trainer" with name and email (GET /api/Users/Trainer).
// If the trainer can't be fetched, nothing is shown – the programs still work.
export default async function MyTrainer() {
  let trainer: User | null = null;
  try {
    trainer = await apiFetch<User>("/api/Users/Trainer");
  } catch {
    return null;
  }
  if (!trainer) return null;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <Avatar firstName={trainer.firstName} lastName={trainer.lastName} />
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Your personal trainer</p>
        <p className="font-semibold text-slate-900">
          {trainer.firstName} {trainer.lastName}
        </p>
        <a href={`mailto:${trainer.email}`} className="text-sm text-indigo-600 hover:text-indigo-800">
          {trainer.email}
        </a>
      </div>
    </div>
  );
}

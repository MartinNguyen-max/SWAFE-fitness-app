import Link from "next/link";
import ProgramList from "@/components/ProgramList";
import { buttonClass, PageHeader } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import type { User, WorkoutProgram } from "@/lib/types";
import { requireRole } from "@/lib/auth";

export default async function TrainerProgramsPage() {
  // Layouts and pages render at the same time, so the page checks the role too before calling the backend
  await requireRole("PersonalTrainer");
  // Fetch programs and clients at the same time
  const [programs, clients] = await Promise.all([
    apiFetch<WorkoutProgram[]>("/api/WorkoutPrograms/trainer"),
    apiFetch<User[]>("/api/Users/Clients"),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Workout programs" subtitle={`${programs.length} programs`}>
        <Link href="/trainer/programs/new" className={buttonClass}>
          + New program
        </Link>
      </PageHeader>
      <ProgramList programs={programs} clients={clients} basePath="/trainer/programs" />
    </div>
  );
}

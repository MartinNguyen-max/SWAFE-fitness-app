import Link from "next/link";
import { notFound } from "next/navigation";
import ExerciseTable from "@/components/ExerciseTable";
import MyTrainer from "@/components/MyTrainer";
import { Card, linkClass, PageHeader } from "@/components/ui";
import { apiFetch, parseId } from "@/lib/api";
import type { WorkoutProgram } from "@/lib/types";
import { requireRole } from "@/lib/auth";

export default async function ClientProgramPage({ params }: PageProps<"/client/programs/[id]">) {
  // Layouts and pages render at the same time, so the page checks the role too before calling the backend
  await requireRole("Client");
  const programId = parseId((await params).id);
  // The client's own programs (with exercises). Looking the id up in this list means a client
  // can't open someone else's program by changing the number in the URL.
  const programs = await apiFetch<WorkoutProgram[]>("/api/WorkoutPrograms");
  const program = programs.find((p) => p.workoutProgramId === programId);
  if (!program) notFound();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        {/* Only show the link back to the list if there is more than one program */}
        {programs.length > 1 && (
          <Link href="/client/programs" className={`text-sm ${linkClass}`}>
            ← All my programs
          </Link>
        )}
        <PageHeader title={program.name ?? "Program"} />
        {program.description && <p className="whitespace-pre-line text-slate-600">{program.description}</p>}
      </div>
      <Card>
        <ExerciseTable exercises={program.exercises ?? []} />
      </Card>
      <MyTrainer />
    </div>
  );
}

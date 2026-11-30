import { redirect } from "next/navigation";
import MyTrainer from "@/components/MyTrainer";
import ProgramList from "@/components/ProgramList";
import { PageHeader } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import type { WorkoutProgram } from "@/lib/types";
import { requireRole } from "@/lib/auth";

export default async function ClientProgramsPage() {
  // Layouts and pages render at the same time, so the page checks the role too before calling the backend
  await requireRole("Client");
  const programs = await apiFetch<WorkoutProgram[]>("/api/WorkoutPrograms");

  // Only one program: show it directly (F6.1.2)
  if (programs.length === 1) {
    redirect(`/client/programs/${programs[0].workoutProgramId}`);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My workout programs"
        subtitle={programs.length > 1 ? "Choose a program to see the exercises." : undefined}
      />
      <ProgramList programs={programs} basePath="/client/programs" />
      <MyTrainer />
    </div>
  );
}

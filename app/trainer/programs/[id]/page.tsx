import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteButton from "@/components/DeleteButton";
import EditDialog from "@/components/EditDialog";
import ExerciseForm from "@/components/ExerciseForm";
import ExerciseTable from "@/components/ExerciseTable";
import ProgramForm from "@/components/ProgramForm";
import { Card, linkClass, PageHeader, SectionTitle } from "@/components/ui";
import { addExercise, deleteProgram, updateProgram } from "@/lib/actions";
import { apiFetch, apiFetchOrNotFound, parseId } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import type { User, WorkoutProgram } from "@/lib/types";

export default async function TrainerProgramPage({ params }: PageProps<"/trainer/programs/[id]">) {
  const session = await requireRole("PersonalTrainer");
  const programId = parseId((await params).id);
  const [program, clients] = await Promise.all([
    apiFetchOrNotFound<WorkoutProgram>(`/api/WorkoutPrograms/${programId}`),
    apiFetch<User[]>("/api/Users/Clients"),
  ]);
  // Another trainer's program: act as if it doesn't exist
  if (program.personalTrainerId !== session.userId) notFound();

  const client = clients.find((c) => c.userId === program.clientId);

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Link href="/trainer/programs" className={`text-sm ${linkClass}`}>
          ← All programs
        </Link>
        <PageHeader title={program.name ?? "Program"}>
          <div className="flex items-start gap-2">
            <EditDialog title="Edit program">
              <ProgramForm
                action={updateProgram.bind(null, programId)}
                clients={clients}
                program={program}
                submitText="Save changes"
              />
            </EditDialog>
            <DeleteButton
              action={deleteProgram.bind(null, programId)}
              confirmText={`Delete the program "${program.name}" and all its exercises? This cannot be undone.`}
              label="Delete program"
            />
          </div>
        </PageHeader>
        <p className="text-sm text-slate-600">
          Client:{" "}
          {client ? (
            <Link href={`/trainer/clients/${client.userId}`} className={linkClass}>
              {client.firstName} {client.lastName}
            </Link>
          ) : (
            "unknown"
          )}
        </p>
        {program.description && <p className="whitespace-pre-line text-slate-600">{program.description}</p>}
      </div>

      <Card>
        <ExerciseTable exercises={program.exercises ?? []} editableProgramId={programId} />
      </Card>

      <section className="space-y-4">
        <SectionTitle>Add exercise</SectionTitle>
        <Card>
          <ExerciseForm action={addExercise.bind(null, programId)} submitText="Add exercise" />
        </Card>
      </section>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteButton from "@/components/DeleteButton";
import EditDialog from "@/components/EditDialog";
import EditUserForm from "@/components/EditUserForm";
import ProgramList from "@/components/ProgramList";
import { Avatar, buttonClass, linkClass, SectionTitle } from "@/components/ui";
import { deleteClient, updateUser } from "@/lib/actions";
import { apiFetch, parseId } from "@/lib/api";
import type { User, WorkoutProgram } from "@/lib/types";
import { requireRole } from "@/lib/auth";

// Server component: one of the trainer's clients and the client's workout programs
export default async function TrainerClientPage({ params }: PageProps<"/trainer/clients/[id]">) {
  // Layouts and pages render at the same time, so the page checks the role too before calling the backend
  await requireRole("PersonalTrainer");
  const clientId = parseId((await params).id);
  const clients = await apiFetch<User[]>("/api/Users/Clients");
  const client = clients.find((c) => c.userId === clientId);
  if (!client) notFound(); // not one of this trainer's clients

  const programs = await apiFetch<WorkoutProgram[]>(`/api/WorkoutPrograms/client/${clientId}`);
  const name = `${client.firstName} ${client.lastName}`;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link href="/trainer/clients" className={`text-sm ${linkClass}`}>
          ← All clients
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar firstName={client.firstName} lastName={client.lastName} />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{name}</h1>
            <p className="text-sm text-slate-600">{client.email}</p>
          </div>
          <div className="flex items-start gap-2">
            <EditDialog title="Edit client">
              <EditUserForm user={client} action={updateUser.bind(null, clientId)} />
            </EditDialog>
            <DeleteButton
              action={deleteClient.bind(null, clientId)}
              confirmText={`Delete ${name} and their workout programs? This cannot be undone.`}
              label="Delete client"
            />
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionTitle>Workout programs ({programs.length})</SectionTitle>
          <Link href={`/trainer/programs/new?clientId=${clientId}`} className={buttonClass}>
            + New program for {client.firstName}
          </Link>
        </div>
        <ProgramList programs={programs} basePath="/trainer/programs" />
      </section>
    </div>
  );
}

import Collapsible from "@/components/Collapsible";
import CreateUserForm from "@/components/CreateUserForm";
import DeleteButton from "@/components/DeleteButton";
import EditDialog from "@/components/EditDialog";
import EditUserForm from "@/components/EditUserForm";
import { Avatar, badgeClass, Card, EmptyText, PageHeader, SectionTitle } from "@/components/ui";
import { deleteClient, deleteTrainer, updateUser } from "@/lib/actions";
import { apiFetch } from "@/lib/api";
import type { WorkoutProgram } from "@/lib/types";
import { getGroupTrainersAndClients } from "@/lib/users";
import { GROUP_PREFIX } from "@/lib/validation";
import { requireRole } from "@/lib/auth";

// Server component: fetches users and programs on the server.
// Each trainer is a Collapsible (client component) that opens to show the trainer's clients.
// The manager can't call /api/Users/Clients (only trainers can), so the clients are found
// in the full user list by their personalTrainerId (see lib/users.ts).
export default async function ManagerPage() {
  // Layouts and pages render at the same time, so the page checks the role too before calling the backend
  await requireRole("Manager");
  const [{ trainers, clients }, programs] = await Promise.all([
    getGroupTrainersAndClients(),
    apiFetch<WorkoutProgram[]>("/api/WorkoutPrograms"), // for the manager: all programs in our group
  ]);
  const programCount = (clientId: number) => programs.filter((p) => p.clientId === clientId).length;

  return (
    <div className="space-y-12">
      <section className="space-y-5">
        <PageHeader title="Personal trainers" />
        {trainers.length === 0 && <EmptyText>There are no trainers yet.</EmptyText>}
        <ul className="space-y-3">
          {trainers.map((trainer) => {
            const name = `${trainer.firstName} ${trainer.lastName}`;
            const trainerClients = clients.filter((c) => c.personalTrainerId === trainer.userId);
            return (
              <li key={trainer.userId}>
                <Collapsible
                  header={
                    <>
                      <Avatar firstName={trainer.firstName} lastName={trainer.lastName} />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-slate-900">{name}</span>
                        <span className="block truncate text-sm text-slate-600">{trainer.email}</span>
                      </span>
                      <span className={`${badgeClass} ml-auto`}>
                        {trainerClients.length} {trainerClients.length === 1 ? "client" : "clients"}
                      </span>
                    </>
                  }
                  actions={
                    <div className="flex items-start gap-2">
                      <EditDialog title="Edit trainer">
                        <EditUserForm user={trainer} action={updateUser.bind(null, trainer.userId)} />
                      </EditDialog>
                      <DeleteButton
                        action={deleteTrainer.bind(null, trainer.userId)}
                        confirmText={`Delete ${name}? This cannot be undone.`}
                        disabledReason={trainerClients.length > 0 ? "Delete this trainer's clients first" : undefined}
                      />
                    </div>
                  }
                >
                  {trainerClients.length === 0 ? (
                    <EmptyText>{trainer.firstName} has no clients yet.</EmptyText>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {trainerClients.map((client) => {
                        const clientName = `${client.firstName} ${client.lastName}`;
                        const count = programCount(client.userId);
                        return (
                          <li key={client.userId} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                            <span className="min-w-0 flex-1">
                              <span className="block font-medium text-slate-900">{clientName}</span>
                              <span className="block text-sm text-slate-500">{client.email}</span>
                            </span>
                            <span className="text-sm text-slate-600">
                              {count} {count === 1 ? "program" : "programs"}
                            </span>
                            <DeleteButton
                              action={deleteClient.bind(null, client.userId)}
                              confirmText={`Delete ${clientName} and their workout programs? This cannot be undone.`}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </Collapsible>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="space-y-4">
        <SectionTitle>Create personal trainer</SectionTitle>
        <Card>
          <CreateUserForm buttonText="Create trainer" emailPlaceholder={`${GROUP_PREFIX}_name@fit.dk`} />
        </Card>
      </section>
    </div>
  );
}

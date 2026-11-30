import Link from "next/link";
import CreateUserForm from "@/components/CreateUserForm";
import DeleteButton from "@/components/DeleteButton";
import EditDialog from "@/components/EditDialog";
import EditUserForm from "@/components/EditUserForm";
import { Card, EmptyText, linkClass, PageHeader, SectionTitle, Table, Td } from "@/components/ui";
import { deleteClient, updateUser } from "@/lib/actions";
import { apiFetch } from "@/lib/api";
import type { User } from "@/lib/types";
import { requireRole } from "@/lib/auth";

// Server component: fetches the clients on the server
export default async function ClientsPage() {
  // Layouts and pages render at the same time, so the page checks the role too before calling the backend
  await requireRole("PersonalTrainer");
  const clients = await apiFetch<User[]>("/api/Users/Clients");

  return (
    <div className="space-y-12">
      <section className="space-y-5">
        <PageHeader
          title="My clients"
          subtitle={`${clients.length} ${clients.length === 1 ? "client" : "clients"} · click a name to see their programs`}
        />
        <Card>
          {clients.length === 0 ? (
            <EmptyText>You have no clients yet.</EmptyText>
          ) : (
            <Table head={["Name", "Email", ""]}>
              {clients.map((client) => {
                const name = `${client.firstName} ${client.lastName}`;
                return (
                  <tr key={client.userId}>
                    <Td>
                      <Link href={`/trainer/clients/${client.userId}`} className={linkClass}>
                        {name}
                      </Link>
                    </Td>
                    <Td className="text-slate-600">{client.email}</Td>
                    <Td>
                      <div className="flex justify-end gap-2">
                        <EditDialog title="Edit client">
                          <EditUserForm user={client} action={updateUser.bind(null, client.userId)} />
                        </EditDialog>
                        <DeleteButton
                          action={deleteClient.bind(null, client.userId)}
                          confirmText={`Delete ${name} and their workout programs? This cannot be undone.`}
                        />
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </Table>
          )}
        </Card>
      </section>

      <section className="space-y-4">
        <SectionTitle>Create client</SectionTitle>
        <Card>
          <CreateUserForm buttonText="Create client" />
        </Card>
      </section>
    </div>
  );
}

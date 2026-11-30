import Link from "next/link";
import ProgramForm from "@/components/ProgramForm";
import { Card, linkClass, PageHeader } from "@/components/ui";
import { createProgram } from "@/lib/actions";
import { apiFetch } from "@/lib/api";
import type { User } from "@/lib/types";
import { requireRole } from "@/lib/auth";

// /trainer/programs/new?clientId=120 pre-selects the client (used on a client's page)
export default async function NewProgramPage({ searchParams }: PageProps<"/trainer/programs/new">) {
  // Layouts and pages render at the same time, so the page checks the role too before calling the backend
  await requireRole("PersonalTrainer");
  const { clientId } = await searchParams;
  const clients = await apiFetch<User[]>("/api/Users/Clients");

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="space-y-2">
        <Link href="/trainer/programs" className={`text-sm ${linkClass}`}>
          ← All programs
        </Link>
        <PageHeader title="New workout program" subtitle="You can add exercises on the next page." />
      </div>
      <Card>
        {clients.length === 0 ? (
          <p className="text-sm text-slate-600">
            You need a client first.{" "}
            <Link href="/trainer/clients" className={linkClass}>
              Create a client
            </Link>
          </p>
        ) : (
          <ProgramForm
            action={createProgram}
            clients={clients}
            defaultClientId={Number(clientId) || undefined}
            submitText="Create program"
          />
        )}
      </Card>
    </div>
  );
}

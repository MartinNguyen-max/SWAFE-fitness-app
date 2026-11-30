import ChangePasswordForm from "@/components/ChangePasswordForm";
import { Avatar, Card, PageHeader, SectionTitle } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { requireSession } from "@/lib/auth";
import type { User } from "@/lib/types";

const roleNames = { Manager: "Manager", PersonalTrainer: "Personal trainer", Client: "Client" };

// Server component: the logged-in user's own details + change password
export default async function AccountPage() {
  const session = await requireSession();
  const me = await apiFetch<User>(`/api/Users/${session.userId}`);
  // The backend only lets trainers and clients change their password (PUT /api/Users/Password)
  const canChangePassword = session.role === "PersonalTrainer" || session.role === "Client";

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <PageHeader title="My account" />

      <Card>
        <div className="flex items-center gap-4">
          <Avatar firstName={me.firstName} lastName={me.lastName} />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">
              {me.firstName} {me.lastName}
            </p>
            <p className="truncate text-sm text-slate-600">{me.email}</p>
          </div>
          <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {roleNames[session.role]}
          </span>
        </div>
      </Card>

      {canChangePassword && (
        <section className="space-y-4">
          <SectionTitle>Change password</SectionTitle>
          <Card>
            <ChangePasswordForm />
          </Card>
        </section>
      )}
    </div>
  );
}

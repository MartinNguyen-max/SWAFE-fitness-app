import { redirect } from "next/navigation";
import { homePath, requireSession } from "@/lib/auth";

// /account is for trainers and clients (change password).
// The backend answers "Cannot change password for managers", so the manager has no account page.
export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  const session = await requireSession();
  if (session.role === "Manager") redirect(homePath(session.role));
  return children;
}

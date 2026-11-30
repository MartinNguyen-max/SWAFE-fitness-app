import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logout } from "@/lib/actions";
import type { Role } from "@/lib/types";
import NavLink from "./NavLink";

const links: Record<Role, { href: string; label: string }[]> = {
  Manager: [{ href: "/manager", label: "Trainers" }],
  PersonalTrainer: [
    { href: "/trainer/programs", label: "Programs" },
    { href: "/trainer/clients", label: "Clients" },
  ],
  Client: [{ href: "/client/programs", label: "My programs" }],
};

const roleNames: Record<Role, string> = {
  Manager: "Manager",
  PersonalTrainer: "Personal trainer",
  Client: "Client",
};

// Server component: reads the session from the cookie
export default async function Navbar() {
  const session = await getSession();
  const roleName = session ? roleNames[session.role] : "";

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-1 gap-y-2 px-4 py-3">
        <Link href="/" className="mr-4 flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-sm font-extrabold text-white">
            F
          </span>
          Fitness
        </Link>
        {session &&
          links[session.role].map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        {session && (
          <div className="ml-auto flex items-center gap-3">
            {session.role === "Manager" ? (
              // The manager can't change password (backend), so there is no account page – just show the role
              <span className="px-2 py-1 text-sm font-medium text-slate-900">{session.name}</span>
            ) : (
              // Trainers and clients: name links to the account page (details + change password)
              <Link
                href="/account"
                title="My account"
                className="flex items-center gap-2 rounded-lg px-2 py-1 transition hover:bg-slate-100"
              >
                <span className="text-sm font-medium text-slate-900">{session.name}</span>
                {/* Only show the role when it says something new compared to the name */}
                {session.name !== roleName && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {roleName}
                  </span>
                )}
              </Link>
            )}
            <form action={logout}>
              <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                Log out
              </button>
            </form>
          </div>
        )}
      </nav>
    </header>
  );
}

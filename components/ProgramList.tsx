import Link from "next/link";
import type { User, WorkoutProgram } from "@/lib/types";
import { badgeClass, EmptyText } from "./ui";

type Props = {
  programs: WorkoutProgram[];
  basePath: string; // "/trainer/programs" or "/client/programs"
  clients?: User[]; // when given, the client's name is shown
};

export default function ProgramList({ programs, basePath, clients }: Props) {
  if (programs.length === 0) {
    return <EmptyText>No workout programs yet.</EmptyText>;
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {programs.map((program) => {
        const client = clients?.find((c) => c.userId === program.clientId);
        const count = program.exercises?.length ?? 0;
        return (
          <li key={program.workoutProgramId}>
            <Link
              href={`${basePath}/${program.workoutProgramId}`}
              className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-slate-900">{program.name}</h3>
                <span className={badgeClass}>
                  {count} {count === 1 ? "exercise" : "exercises"}
                </span>
              </div>
              {program.description && <p className="mt-1 text-sm text-slate-600">{program.description}</p>}
              <div className="mt-auto flex items-center justify-between pt-4 text-sm text-slate-500">
                <span>{clients && `Client: ${client ? `${client.firstName} ${client.lastName}` : "unknown"}`}</span>
                <span className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600">→</span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

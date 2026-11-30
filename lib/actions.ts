"use server";

// All server actions. Rules followed by every action:
// 1. Check who is logged in and that they own the thing they change (a changed request
//    could otherwise touch another trainer's or another group's data).
// 2. Validate every field on the server (lib/validation.ts) – browser checks can be bypassed,
//    and the backend itself accepts things like "-1 sets".
// 3. Return { error } for problems the user can fix, so the form shows a message and keeps its values.

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "./api";
import { decodeToken, getSession, homePath, TOKEN_COOKIE } from "./auth";
import type { Exercise, FormState, Session, User, WorkoutProgram } from "./types";
import { getGroupTrainersAndClients } from "./users";
import {
  checkNewPassword,
  checkUserFields,
  friendlyUserError,
  GROUP_PREFIX,
  hasGroupPrefix,
  LIMITS,
} from "./validation";

// ---------- Helpers ----------

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

// A whole number from the form, or NaN
function int(formData: FormData, key: string): number {
  const value = text(formData, key);
  return /^\d+$/.test(value) ? Number(value) : NaN;
}

// Turns a backend error into a form message; anything else (e.g. the backend is down) goes to the error page
function apiError(e: unknown, friendly: (message: string) => string = (m) => m): FormState {
  if (e instanceof ApiError) return { error: friendly(e.message) };
  throw e;
}

async function sessionWithRole(role: Session["role"]): Promise<Session | null> {
  const session = await getSession();
  return session?.role === role ? session : null;
}

// The trainer's own program, or null if it doesn't exist or belongs to another trainer
async function getOwnProgram(session: Session, programId: number): Promise<WorkoutProgram | null> {
  try {
    const program = await apiFetch<WorkoutProgram>(`/api/WorkoutPrograms/${programId}`);
    return program.personalTrainerId === session.userId ? program : null;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  }
}

async function isOwnClient(clientId: number): Promise<boolean> {
  const clients = await apiFetch<User[]>("/api/Users/Clients"); // only the trainer's own clients
  return clients.some((c) => c.userId === clientId);
}

// ---------- Login / logout (F1) ----------

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email and password are required." };

  let token: string;
  try {
    const data = await apiFetch<{ jwt: string }>("/api/Users/login", {
      method: "POST",
      body: { email, password },
    });
    token = data.jwt;
  } catch (e) {
    if (e instanceof ApiError) return { error: "Wrong email or password." };
    throw e;
  }

  const session = decodeToken(token);
  if (!session) return { error: "Unexpected response from the server." };

  const cookieStore = await cookies();
  cookieStore.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // the JWT is valid for 24 hours
  });

  redirect(homePath(session.role));
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(TOKEN_COOKIE);
  redirect("/login");
}

// ---------- Users: create (F2.1 manager -> trainer, F3.2 trainer -> client) ----------

function readUserFields(formData: FormData) {
  return {
    firstName: text(formData, "firstName"),
    lastName: text(formData, "lastName"),
    email: text(formData, "email"),
  };
}

export async function createUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  const fields = readUserFields(formData);
  const password = String(formData.get("password") ?? "");
  const error = checkUserFields(fields) ?? checkNewPassword(password);
  if (error) return { error };
  // The manager's trainer list only finds trainers with our prefix (see lib/users.ts)
  if (session.role === "Manager" && !hasGroupPrefix(fields.email)) {
    return { error: `Trainer emails must start with "${GROUP_PREFIX}_", e.g. ${GROUP_PREFIX}_anna@fit.dk.` };
  }

  // The role of the logged-in user decides which kind of user is created
  let body;
  if (session.role === "Manager") {
    body = { ...fields, password, accountType: "PersonalTrainer", personalTrainerId: null };
  } else if (session.role === "PersonalTrainer") {
    body = { ...fields, password, accountType: "Client", personalTrainerId: session.userId };
  } else {
    return { error: "You are not allowed to create users." };
  }

  try {
    await apiFetch("/api/Users", { method: "POST", body });
  } catch (e) {
    return apiError(e, friendlyUserError);
  }

  revalidatePath(session.role === "Manager" ? "/manager" : "/trainer", "layout");
  return { success: `${fields.firstName} ${fields.lastName} was created.` };
}

// ---------- Users: edit name/email (manager -> own trainers, trainer -> own clients) ----------

// PUT /api/Users/{id} requires a "password" field but ignores it – the password does NOT change
// (tested 2026-11-23). Passwords are changed with changePassword() instead.
const IGNORED_PASSWORD = "unchanged";

export async function updateUser(userId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login");
  const fields = readUserFields(formData);
  const error = checkUserFields(fields);
  if (error) return { error };

  try {
    let user: User | undefined;
    if (session.role === "Manager") {
      const { trainers } = await getGroupTrainersAndClients();
      user = trainers.find((t) => t.userId === userId);
      if (user && !hasGroupPrefix(fields.email)) {
        return { error: `Trainer emails must start with "${GROUP_PREFIX}_".` };
      }
    } else if (session.role === "PersonalTrainer") {
      const clients = await apiFetch<User[]>("/api/Users/Clients");
      user = clients.find((c) => c.userId === userId);
    }
    if (!user) return { error: "You can't edit this user." };

    await apiFetch(`/api/Users/${userId}`, {
      method: "PUT",
      body: {
        userId,
        ...fields,
        password: IGNORED_PASSWORD,
        personalTrainerId: user.personalTrainerId,
        accountType: user.accountType,
      },
    });
  } catch (e) {
    return apiError(e, friendlyUserError);
  }

  revalidatePath(session.role === "Manager" ? "/manager" : "/trainer", "layout");
  return { success: "Saved." };
}

// ---------- Users: change own password (trainer and client) ----------

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getSession();
  if (session?.role !== "PersonalTrainer" && session?.role !== "Client") {
    return { error: "Only trainers and clients can change their password." };
  }

  const oldPassword = String(formData.get("oldPassword") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (!oldPassword) return { error: "Enter your current password." };
  const error = checkNewPassword(password);
  if (error) return { error };
  if (password !== confirmPassword) return { error: "The two new passwords are not the same." };
  if (password === oldPassword) return { error: "The new password must be different from the current one." };

  try {
    // The endpoint needs the email, which is not in the JWT
    const me = await apiFetch<User>(`/api/Users/${session.userId}`);
    await apiFetch("/api/Users/Password", {
      method: "PUT",
      body: { email: me.email, oldPassword, password },
    });
  } catch (e) {
    // The backend answers {"oldPassword": ["No match"]} when the current password is wrong
    return apiError(e, (m) => (/no match/i.test(m) ? "Your current password is wrong." : m));
  }

  return { success: "Your password was changed." };
}

// ---------- Delete trainer / client ----------
// Used with DeleteButton and bind(), e.g. deleteTrainer.bind(null, trainerId).

// Manager deletes a trainer. Not allowed while the trainer has clients, so no client is left without a trainer.
export async function deleteTrainer(trainerId: number): Promise<FormState> {
  const session = await sessionWithRole("Manager");
  if (!session) return { error: "Only the manager can delete trainers." };

  try {
    const { trainers, clients } = await getGroupTrainersAndClients();
    if (!trainers.some((t) => t.userId === trainerId)) return { error: "Trainer not found." };
    if (clients.some((c) => c.personalTrainerId === trainerId)) {
      return { error: "Delete this trainer's clients first." };
    }
    await apiFetch(`/api/Users/${trainerId}`, { method: "DELETE" });
  } catch (e) {
    return apiError(e);
  }

  revalidatePath("/manager");
  return undefined;
}

// Manager or trainer deletes a client. The client's workout programs are deleted first,
// so no program is left pointing to a client that no longer exists.
export async function deleteClient(clientId: number): Promise<FormState> {
  const session = await getSession();

  try {
    let programs: WorkoutProgram[];
    if (session?.role === "PersonalTrainer") {
      if (!(await isOwnClient(clientId))) return { error: "Client not found." };
      programs = await apiFetch<WorkoutProgram[]>("/api/WorkoutPrograms/trainer");
    } else if (session?.role === "Manager") {
      const { clients } = await getGroupTrainersAndClients();
      if (!clients.some((c) => c.userId === clientId)) return { error: "Client not found." };
      programs = await apiFetch<WorkoutProgram[]>("/api/WorkoutPrograms"); // all programs in our group
    } else {
      return { error: "You are not allowed to delete clients." };
    }

    for (const program of programs.filter((p) => p.clientId === clientId)) {
      await apiFetch(`/api/WorkoutPrograms/${program.workoutProgramId}`, { method: "DELETE" });
    }
    await apiFetch(`/api/Users/${clientId}`, { method: "DELETE" });
  } catch (e) {
    return apiError(e);
  }

  // "layout" refreshes every page below the path (lists, counts, dropdowns)
  revalidatePath(session.role === "Manager" ? "/manager" : "/trainer", "layout");
  // Deleted from the client's own page -> go back to the list
  if (session.role === "PersonalTrainer") redirect("/trainer/clients");
  return undefined;
}

// ---------- Workout programs: create / edit / delete (F4.2 + extras) ----------

function readProgramFields(formData: FormData): { error: string } | { name: string; description: string; clientId: number } {
  const name = text(formData, "name");
  const description = text(formData, "description");
  const clientId = int(formData, "clientId");
  if (!name) return { error: "The program needs a name." };
  if (name.length > LIMITS.programName) return { error: `The name can be at most ${LIMITS.programName} characters.` };
  if (description.length > LIMITS.description) return { error: "The description is too long." };
  if (!clientId) return { error: "Choose a client." };
  return { name, description, clientId };
}

export async function createProgram(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await sessionWithRole("PersonalTrainer");
  if (!session) return { error: "Only trainers can create programs." };
  const fields = readProgramFields(formData);
  if ("error" in fields) return fields;

  let program: WorkoutProgram | null;
  try {
    if (!(await isOwnClient(fields.clientId))) return { error: "Choose one of your own clients." };
    program = await apiFetch<WorkoutProgram | null>("/api/WorkoutPrograms", {
      method: "POST",
      body: { ...fields, exercises: [] },
    });
  } catch (e) {
    return apiError(e);
  }

  revalidatePath("/trainer", "layout");
  redirect(program?.workoutProgramId ? `/trainer/programs/${program.workoutProgramId}` : "/trainer/programs");
}

export async function updateProgram(programId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const session = await sessionWithRole("PersonalTrainer");
  if (!session) return { error: "Only trainers can edit programs." };
  const fields = readProgramFields(formData);
  if ("error" in fields) return fields;

  try {
    if (!(await getOwnProgram(session, programId))) return { error: "Program not found." };
    if (!(await isOwnClient(fields.clientId))) return { error: "Choose one of your own clients." };
    await apiFetch(`/api/WorkoutPrograms/${programId}`, {
      method: "PUT",
      body: { workoutProgramId: programId, ...fields, personalTrainerId: session.userId },
    });
  } catch (e) {
    return apiError(e);
  }

  revalidatePath("/trainer", "layout");
  return { success: "Saved." };
}

// The backend also deletes the program's exercises
export async function deleteProgram(programId: number): Promise<FormState> {
  const session = await sessionWithRole("PersonalTrainer");
  if (!session) return { error: "Only trainers can delete programs." };

  try {
    if (!(await getOwnProgram(session, programId))) return { error: "Program not found." };
    await apiFetch(`/api/WorkoutPrograms/${programId}`, { method: "DELETE" });
  } catch (e) {
    return apiError(e);
  }

  revalidatePath("/trainer", "layout");
  redirect("/trainer/programs");
}

// ---------- Exercises: add / edit / delete (F5.1 + extras) ----------

type ExerciseFields = Pick<Exercise, "name" | "description" | "sets" | "repetitions" | "time">;

// An exercise has repetitions OR a time. The backend requires both fields ("The Time field is
// required"), so the unused one is sent empty – like the seeded data does it (time "" / repetitions 0).
function readExerciseFields(formData: FormData): { error: string } | ExerciseFields {
  const name = text(formData, "name");
  const description = text(formData, "description");
  const sets = int(formData, "sets");
  const type = formData.get("type");
  const repetitions = int(formData, "repetitions");
  const time = text(formData, "time");

  if (!name || !description) return { error: "Name and description are required." };
  if (name.length > LIMITS.exerciseName) return { error: `The name can be at most ${LIMITS.exerciseName} characters.` };
  if (description.length > LIMITS.description) return { error: "The description is too long." };
  if (!(sets >= 1 && sets <= LIMITS.setsMax)) return { error: `Sets must be a whole number from 1 to ${LIMITS.setsMax}.` };

  if (type === "reps") {
    if (!(repetitions >= 1 && repetitions <= LIMITS.repsMax)) {
      return { error: `Repetitions must be a whole number from 1 to ${LIMITS.repsMax}.` };
    }
    return { name, description, sets, repetitions, time: "" };
  }
  if (type === "time") {
    if (!time || !/\d/.test(time)) return { error: 'Enter a time with a number, e.g. "30 sec" or "1 min".' };
    if (time.length > LIMITS.time) return { error: `The time can be at most ${LIMITS.time} characters.` };
    return { name, description, sets, repetitions: 0, time };
  }
  return { error: "Choose repetitions or time." };
}

export async function addExercise(programId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const session = await sessionWithRole("PersonalTrainer");
  if (!session) return { error: "Only trainers can add exercises." };
  const fields = readExerciseFields(formData);
  if ("error" in fields) return fields;

  try {
    if (!(await getOwnProgram(session, programId))) return { error: "Program not found." };
    await apiFetch(`/api/Exercises/Program/${programId}`, { method: "POST", body: fields });
  } catch (e) {
    return apiError(e);
  }

  revalidatePath("/trainer", "layout");
  return { success: `${fields.name} was added.` };
}

export async function updateExercise(
  programId: number,
  exerciseId: number,
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const session = await sessionWithRole("PersonalTrainer");
  if (!session) return { error: "Only trainers can edit exercises." };
  const fields = readExerciseFields(formData);
  if ("error" in fields) return fields;

  try {
    const program = await getOwnProgram(session, programId);
    if (!program?.exercises?.some((e) => e.exerciseId === exerciseId)) return { error: "Exercise not found." };
    // workoutProgramId and personalTrainerId MUST be sent – without them the backend
    // removes the exercise from its program (tested 2026-11-23)
    await apiFetch(`/api/Exercises/${exerciseId}`, {
      method: "PUT",
      body: { exerciseId, ...fields, workoutProgramId: programId, personalTrainerId: session.userId },
    });
  } catch (e) {
    return apiError(e);
  }

  revalidatePath("/trainer", "layout");
  return { success: "Saved." };
}

export async function deleteExercise(programId: number, exerciseId: number): Promise<FormState> {
  const session = await sessionWithRole("PersonalTrainer");
  if (!session) return { error: "Only trainers can delete exercises." };

  try {
    const program = await getOwnProgram(session, programId);
    if (!program?.exercises?.some((e) => e.exerciseId === exerciseId)) return { error: "Exercise not found." };
    await apiFetch(`/api/Exercises/${exerciseId}`, { method: "DELETE" });
  } catch (e) {
    return apiError(e);
  }

  revalidatePath("/trainer", "layout");
  return undefined;
}

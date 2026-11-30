import { apiFetch } from "./api";
import type { User } from "./types";
import { hasGroupPrefix } from "./validation";

// For the manager. GET /api/Users returns the users of *every* group and has no group field,
// so we keep the trainers whose email starts with "g10_", and the clients that belong to them.
export async function getGroupTrainersAndClients(): Promise<{ trainers: User[]; clients: User[] }> {
  const users = await apiFetch<User[]>("/api/Users");

  const trainers = users
    .filter((u) => u.accountType === "PersonalTrainer" && hasGroupPrefix(u.email))
    .sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`));

  const trainerIds = new Set(trainers.map((t) => t.userId));
  const clients = users.filter(
    (u) => u.accountType === "Client" && u.personalTrainerId !== null && trainerIds.has(u.personalTrainerId)
  );

  return { trainers, clients };
}

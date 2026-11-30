# Backend API reference

Base URL: `https://assignment2.swafe.dk`
Swagger UI: <https://assignment2.swafe.dk/swagger/index.html>
OpenAPI JSON: `https://assignment2.swafe.dk/swagger/v1/swagger.json`

> **Note:** The server has a firewall (ModSecurity) that blocks requests that look like bots, for example plain `curl` without a browser `User-Agent`. Requests from the browser and from Next.js `fetch` should be fine, but keep it in mind if you get a strange `455` HTML error.

## Authentication

1. `POST /api/Users/login` with `{ "email": "...", "password": "..." }`
2. The response is `{ "jwt": "<token>" }`
3. Every other request must send the header `Authorization: Bearer <token>`

The JWT payload contains information about the user. We decode it in the app to know who is logged in. Example payload (logged in as `g10_m@fit.dk`, checked 2026-11-20):

```json
{
  "Name": "Superman",
  "Role": "PersonalTrainer",
  "UserId": "118",
  "GroupId": "bf252698-1deb-4add-bc4f-efcac45247a5",
  "nbf": "1795185670",
  "exp": "1795272070"
}
```

| Claim | Meaning | Note |
| --- | --- | --- |
| `Name` | First name | |
| `Role` | `Manager`, `PersonalTrainer` or `Client` | |
| `UserId` | The user's id | **A string**, so convert it with `Number(...)` |
| `exp` | Expiry time (unix seconds) | A string. The token is valid for **24 hours**, so the cookie gets the same lifetime |

Our seeded user ids (group g10): Manager = 117, Superman = 118, John Doe (client) = 120. The ids are **not** 2/3 as the PDF suggests, so never hard-code ids.

Roles (`accountType`): `Manager`, `PersonalTrainer`, `Client`.

## Endpoints we use

| Requirement | Method & path | Who | Notes |
| --- | --- | --- | --- |
| F1 Login | `POST /api/Users/login` | all | Returns `{ jwt }` |
| F2.1 Create trainer | `POST /api/Users` | manager | `accountType: "PersonalTrainer"` |
| F2.2 List trainers | `GET /api/Users` | manager | Users of **all** groups; we keep `PersonalTrainer`s with a `g10_` email (D15) |
| Trainer's clients (extra) | `GET /api/Users` | manager | Clients whose `personalTrainerId` is the trainer's id |
| Delete trainer (extra) | `DELETE /api/Users/{id}` | manager | Only our own trainers without clients (D16) |
| Delete client (extra) | `DELETE /api/WorkoutPrograms/{id}` for each of the client's programs, then `DELETE /api/Users/{id}` | trainer | (D16) |
| Delete program (extra) | `DELETE /api/WorkoutPrograms/{id}` | trainer | Also deletes its exercises |
| Delete exercise (extra) | `DELETE /api/Exercises/{id}` | trainer | |
| Edit trainer / client (extra) | `PUT /api/Users/{id}` | manager (own trainers), trainer (own clients) | Body = `UserDto`. `password` is **required but ignored** – the password does not change |
| Own profile (extra) | `GET /api/Users/{id}` | all | Used on `/account` and to get the email for a password change |
| Change password (extra) | `PUT /api/Users/Password` | trainer, client (manager: "Cannot change password for managers") | `{ email, oldPassword, password }`. Wrong old password -> `{"oldPassword": ["No match"]}` |
| Client's trainer (extra) | `GET /api/Users/Trainer` | client | "Your personal trainer" card |
| Programs of one client (extra) | `GET /api/WorkoutPrograms/client/{id}` | trainer | Client details page |
| Edit program (extra) | `PUT /api/WorkoutPrograms/{id}` | trainer | Body: `{ workoutProgramId, name, description, personalTrainerId, clientId }` |
| Edit exercise (extra) | `PUT /api/Exercises/{id}` | trainer | Must include `workoutProgramId` and `personalTrainerId`, otherwise the exercise is **removed from its program** |
| Programs per client (extra) | `GET /api/WorkoutPrograms` | manager | For the manager: all programs in our group |
| F3.1 List clients | `GET /api/Users/Clients` | trainer | The trainer's own clients |
| F3.2 Create client | `POST /api/Users` | trainer | `accountType: "Client"`, `personalTrainerId` = own id |
| F4.1 List programs | `GET /api/WorkoutPrograms/trainer` | trainer | Programs created by the trainer |
| F4.2 Create program | `POST /api/WorkoutPrograms` | trainer | Body: `CreateWorkoutDto` |
| F4.3 / F6 Program details | `GET /api/WorkoutPrograms/{id}` | trainer, client | Returns the program with exercises |
| F5.1 Add exercise | `POST /api/Exercises/Program/{programId}` | trainer | Body: `CreateExerciseDto` |
| F6.1 Client's programs | `GET /api/WorkoutPrograms` | client | "All programs associated with the current user" |

Endpoints we do **not** use: `GET /api/Exercises`, `GET /api/Exercises/unassigned`, `POST /api/Exercises` and `GET /api/Exercises/{id}` (the exercise "library"). Tested 2026-11-23: `POST /api/Exercises` saves the exercise with `personalTrainerId: null`, so it never shows up in `/unassigned` or `GET /api/Exercises` again – the feature can't work with this backend.

## Backend behaviour we found while testing (2026-11-20)

- `GET /api/Users` returns users from **all groups** (111 users), not only ours. That is why F2.2 was dropped ([decisions.md](decisions.md) D10).
- `POST /api/WorkoutPrograms` returns `201` with the created `WorkoutProgram`, so we can redirect to its id.
- `POST /api/Exercises/Program/{id}` returns `201` with the created `Exercise`.
- When a group is registered, the backend seeds a sample program "Easy" for John Doe with two exercises (Push ups with reps, Plank with time).
- The seeded data is not consistent about reps/time: Push ups has `time: ""`, and Plank has `repetitions: 0`.
- Login errors come back as `{"": ["Invalid login"]}`.
- (2026-11-23) Tested with temporary g10 users (deleted afterwards): the backend accepts `sets: -1` and similar, so all limits are checked in our server actions. A duplicate email gives `{"error": "Email address all ready registered"}`. A trainer can **not** reset a client's password – `PUT /api/Users/Password` always needs the old password. The manager can't delete exercises (`Only personal trainers can call this endpoint`).
- (2026-11-30) As the manager: `DELETE /api/WorkoutPrograms/{id}` -> `Only personal trainers can call this endpoint`; `DELETE /api/Users/{clientId}` works but leaves the client's programs behind; deleting a trainer who still has clients fails with a database error (500).
- (2026-11-23) `GET /api/Users/Clients` as the manager returns `400 {"error":"Only personal trainers can call this endpoint"}`.
- (2026-11-23) `POST /api/Exercises/Program/{id}` with `time: null` fails with "The Time field is required". Send `time: ""` with repetitions, and `repetitions: 0` with a time.

## Data models (DTOs)

### `CreateUserDto` (POST /api/Users)

| Field | Type | Rules |
| --- | --- | --- |
| `firstName` | string | required, max 64 |
| `lastName` | string | required, max 32 |
| `email` | string (email) | required, max 254 |
| `password` | string | required, max 60 |
| `personalTrainerId` | number \| null | only for clients |
| `accountType` | string | `"PersonalTrainer"` or `"Client"` |

### `UserDto` (response)

Same as above plus `userId: number`.

### `CreateWorkoutDto` (POST /api/WorkoutPrograms)

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string \| null | |
| `description` | string \| null | max 4096 |
| `exercises` | `CreateExerciseDto[]` \| null | can be empty; we add exercises afterwards |
| `clientId` | number \| null | the client the program is for |

### `WorkoutProgram` (response)

| Field | Type |
| --- | --- |
| `workoutProgramId` | number |
| `groupId` | string (uuid) |
| `name` | string \| null (max 64) |
| `description` | string \| null |
| `exercises` | `Exercise[]` \| null |
| `personalTrainerId` | number |
| `clientId` | number \| null |

### `CreateExerciseDto` (POST /api/Exercises/Program/{programId})

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string \| null | max 64 |
| `description` | string \| null | max 4096 |
| `sets` | number \| null | integer |
| `repetitions` | number \| null | integer – use this **or** `time` |
| `time` | string \| null | max 32, e.g. `"30 sec"` |

### `Exercise` (response)

Same as `CreateExerciseDto` plus `exerciseId`, `groupId`, `workoutProgramId`, `personalTrainerId`.

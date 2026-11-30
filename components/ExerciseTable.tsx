import { deleteExercise, updateExercise } from "@/lib/actions";
import type { Exercise } from "@/lib/types";
import DeleteButton from "./DeleteButton";
import EditDialog from "./EditDialog";
import ExerciseForm from "./ExerciseForm";
import { EmptyText, Table, Td } from "./ui";

// An exercise has either a time (e.g. "30 sec") or a number of repetitions.
// The unused field is "" or 0 (see readExerciseFields in lib/actions.ts).
function repsOrTime(exercise: Exercise): string {
  if (exercise.time) return exercise.time;
  if (exercise.repetitions) return `${exercise.repetitions} reps`;
  return "–";
}

type Props = {
  exercises: Exercise[];
  editableProgramId?: number; // given on the trainer's page: adds edit and delete buttons to each row
};

export default function ExerciseTable({ exercises, editableProgramId }: Props) {
  if (exercises.length === 0) {
    return <EmptyText>This program has no exercises yet.</EmptyText>;
  }

  const head = ["Exercise", "Description", "Sets", "Reps/time"];
  if (editableProgramId) head.push("");

  return (
    <Table head={head}>
      {exercises.map((exercise) => (
        <tr key={exercise.exerciseId}>
          <Td className="font-semibold text-slate-900">{exercise.name}</Td>
          <Td className="whitespace-pre-line text-slate-600">{exercise.description}</Td>
          <Td className="text-slate-800">{exercise.sets ?? "–"}</Td>
          <Td className="whitespace-nowrap font-medium text-indigo-700">{repsOrTime(exercise)}</Td>
          {editableProgramId && (
            <Td>
              <div className="flex items-start justify-end gap-2">
                <EditDialog title="Edit exercise">
                  <ExerciseForm
                    action={updateExercise.bind(null, editableProgramId, exercise.exerciseId)}
                    exercise={exercise}
                    submitText="Save changes"
                  />
                </EditDialog>
                <DeleteButton
                  action={deleteExercise.bind(null, editableProgramId, exercise.exerciseId)}
                  confirmText={`Delete the exercise "${exercise.name}"?`}
                />
              </div>
            </Td>
          )}
        </tr>
      ))}
    </Table>
  );
}

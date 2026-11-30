import LoginForm from "@/components/LoginForm";
import { Card } from "@/components/ui";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm pt-10">
      <Card className="p-8">
        <h1 className="mb-6 text-3xl font-bold tracking-tight text-slate-900">Welcome back</h1>
        <LoginForm />
      </Card>
    </div>
  );
}

import Link from "next/link";
import { buttonClass, Card } from "@/components/ui";

// Shown for unknown URLs, and when notFound() is called (e.g. /trainer/programs/abc or someone else's program)
export default function NotFound() {
  return (
    <div className="mx-auto max-w-md pt-10">
      <Card className="text-center">
        <p className="text-5xl font-bold text-indigo-600">404</p>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">Page not found</h1>
        <p className="mt-1 text-sm text-slate-600">It doesn&apos;t exist, or you don&apos;t have access to it.</p>
        <Link href="/" className={`${buttonClass} mt-6`}>
          Go to start page
        </Link>
      </Card>
    </div>
  );
}

import { requireSession } from "@/lib/auth";

// Any logged-in user may see /account
export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  await requireSession();
  return children;
}

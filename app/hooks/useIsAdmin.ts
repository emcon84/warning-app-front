import { useUser } from "@clerk/nextjs";

const ADMIN_CLERK_IDS = (process.env.NEXT_PUBLIC_ADMIN_CLERK_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);

/** Only decides what to show: the API checks the permission again. */
export function useIsAdmin(): boolean {
  const { user } = useUser();
  return !!user && ADMIN_CLERK_IDS.includes(user.id);
}

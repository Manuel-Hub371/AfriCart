import { redirect } from "next/navigation";

/**
 * `/admin` is the public administrator entry point. Keep one canonical
 * authentication screen so direct visits, bookmarks, and protected-route
 * redirects all use the redesigned administrator login flow.
 */
export default function AdminEntryPage() {
  redirect("/admin/login");
}

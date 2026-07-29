import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth-server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const context = await getAuthContext();
  if (!context) redirect("/login");

  return <DashboardShell user={context.user}>{children}</DashboardShell>;
}

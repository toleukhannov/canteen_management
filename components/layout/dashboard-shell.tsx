"use client";

import { useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import { JWTPayload } from "@/lib/auth";

interface DashboardShellProps {
  session: JWTPayload;
  children: React.ReactNode;
}

export function DashboardShell({ session, children }: DashboardShellProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex">
      <Sidebar role={session.role} userName={session.name} onLogout={handleLogout} />
      <main className="flex-1 ml-[240px] min-h-screen">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}

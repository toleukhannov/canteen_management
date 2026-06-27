import { db } from "@/lib/db";
import { UsersClient } from "@/components/users/users-client";

export default async function UsersPage() {
  const users = await db.user.findMany({
    select: { id: true, email: true, name: true, role: true, isActive: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Пользователи</h1>
      <UsersClient initialUsers={JSON.parse(JSON.stringify(users))} />
    </div>
  );
}

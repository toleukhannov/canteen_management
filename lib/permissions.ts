import { Role } from "@prisma/client";

const ROLE_HIERARCHY: Record<Role, number> = {
  COOK: 1,
  OWNER: 2,
  ADMIN: 3,
};

export function hasMinRole(userRole: Role | undefined | null, minRole: Role): boolean {
  if (!userRole) return false;
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[minRole];
}

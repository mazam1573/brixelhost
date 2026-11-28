import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("UNAUTHENTICATED");
  }
  return session;
}

export async function requireRole(roles: Array<"ADMIN" | "STAFF" | "CLIENT">) {
  const session = await requireSession();
  if (!roles.includes(session.user.role)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function audit(input: {
  action: string;
  entity: string;
  entityId?: string;
  userId?: string;
  staffId?: string;
  meta?: unknown;
}) {
  await db.auditLog.create({
    data: {
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      userId: input.userId,
      staffId: input.staffId,
      meta: input.meta ? JSON.stringify(input.meta) : undefined,
    },
  });
}

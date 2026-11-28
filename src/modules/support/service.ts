import { db } from "@/lib/db";

export async function listTickets(userId?: string) {
  return db.ticket.findMany({
    where: userId ? { userId } : undefined,
    include: { user: true, messages: { orderBy: { createdAt: "asc" }, include: { user: true } } },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getTicket(id: string, userId?: string) {
  return db.ticket.findFirst({
    where: { id, ...(userId ? { userId } : {}) },
    include: { user: true, messages: { orderBy: { createdAt: "asc" }, include: { user: true } } },
  });
}

export async function createTicket(input: {
  userId: string;
  subject: string;
  body: string;
  priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
}) {
  return db.ticket.create({
    data: {
      userId: input.userId,
      subject: input.subject,
      priority: input.priority ?? "NORMAL",
      messages: { create: { userId: input.userId, body: input.body } },
    },
  });
}

export async function replyTicket(input: {
  ticketId: string;
  userId: string;
  body: string;
  asStaff?: boolean;
}) {
  await db.ticketMessage.create({
    data: { ticketId: input.ticketId, userId: input.userId, body: input.body },
  });
  return db.ticket.update({
    where: { id: input.ticketId },
    data: { status: input.asStaff ? "ANSWERED" : "PENDING" },
  });
}

export async function closeTicket(id: string) {
  return db.ticket.update({ where: { id }, data: { status: "CLOSED" } });
}

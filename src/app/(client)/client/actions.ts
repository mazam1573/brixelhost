"use server";

import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createTicket, replyTicket } from "@/modules/support/service";
import { requestCancel } from "@/modules/billing/service";
import { addDomain, addMailbox, addWebsite } from "@/modules/portal/service";
import { redirect } from "next/navigation";

async function uid() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user.id;
}

export async function createTicketAction(formData: FormData) {
  const userId = await uid();
  await createTicket({
    userId,
    subject: String(formData.get("subject")),
    body: String(formData.get("body")),
  });
  revalidatePath("/client/tickets");
}

export async function replyTicketAction(formData: FormData) {
  const userId = await uid();
  await replyTicket({
    ticketId: String(formData.get("ticketId")),
    userId,
    body: String(formData.get("body")),
  });
  revalidatePath("/client/tickets");
}

export async function cancelServiceAction(formData: FormData) {
  const userId = await uid();
  await requestCancel(String(formData.get("serviceId")), userId);
  revalidatePath("/client");
}

export async function addWebsiteAction(formData: FormData) {
  await uid();
  await addWebsite(String(formData.get("serviceId")), String(formData.get("domain")));
  revalidatePath("/client/websites");
}

export async function addMailboxAction(formData: FormData) {
  await uid();
  await addMailbox(
    String(formData.get("serviceId")),
    String(formData.get("address")),
    String(formData.get("forwardTo") || "") || undefined,
  );
  revalidatePath("/client/emails");
}

export async function addDomainAction(formData: FormData) {
  const userId = await uid();
  await addDomain(userId, String(formData.get("name")));
  revalidatePath("/client/domains");
}

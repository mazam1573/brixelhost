"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole, audit } from "@/lib/rbac";
import {
  upsertOffer,
  upsertLocation,
  upsertPackage,
  upsertProduct,
} from "@/modules/catalog/service";
import { updateLeadStatus, upsertFaq, upsertPage, upsertPost } from "@/modules/cms/service";
import { fulfillOrder, markOrderPaid } from "@/modules/checkout/service";
import { approveCancel, upgradeService } from "@/modules/billing/service";
import { closeTicket, replyTicket } from "@/modules/support/service";
import { setSetting } from "@/lib/settings";
import { db } from "@/lib/db";
import { getProvider, resolveKind } from "@/modules/provisioning";

export async function saveProductAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await upsertProduct({
    id: String(formData.get("id") || "") || undefined,
    slug: String(formData.get("slug")),
    name: String(formData.get("name")),
    tagline: String(formData.get("tagline")),
    description: String(formData.get("description")),
    type: String(formData.get("type")) as never,
    isActive: formData.get("isActive") === "on",
    sortOrder: Number(formData.get("sortOrder") ?? 0),
  });
  revalidatePath("/admin/packages");
  redirect("/admin/packages");
}

export async function savePackageAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  const featuresRaw = String(formData.get("features") ?? "");
  const features = featuresRaw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [key, label, value] = line.split("|").map((part) => part.trim());
      return { key: key || "feature", label: label || key, value: value || "" };
    });
  await upsertPackage({
    id: String(formData.get("id") || "") || undefined,
    productId: String(formData.get("productId")),
    slug: String(formData.get("slug")),
    name: String(formData.get("name")),
    tagline: String(formData.get("tagline")),
    introPrice: Number(formData.get("introPrice")),
    renewalPrice: Number(formData.get("renewalPrice")),
    isPopular: formData.get("isPopular") === "on",
    isActive: formData.get("isActive") === "on",
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    features,
    cycleIds: String(formData.get("cycleIds") ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean),
  });
  revalidatePath("/");
  revalidatePath("/admin/packages");
  redirect("/admin/packages");
}

export async function saveOfferAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await upsertOffer({
    id: String(formData.get("id") || "") || undefined,
    code: String(formData.get("code")),
    name: String(formData.get("name")),
    discountPercent: Number(formData.get("discountPercent") ?? 0),
    discountAmount: Number(formData.get("discountAmount") ?? 0),
    productId: String(formData.get("productId") || "") || null,
    isActive: formData.get("isActive") === "on",
  });
  revalidatePath("/admin/offers");
  redirect("/admin/offers");
}

export async function saveLocationAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await upsertLocation({
    id: String(formData.get("id") || "") || undefined,
    code: String(formData.get("code")),
    country: String(formData.get("country")),
    city: String(formData.get("city")),
    continent: String(formData.get("continent")),
    latencyCopy: String(formData.get("latencyCopy") ?? ""),
    isActive: formData.get("isActive") === "on",
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    productIds: String(formData.get("productIds") ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean),
  });
  revalidatePath("/locations");
  revalidatePath("/admin/locations");
  redirect("/admin/locations");
}

export async function markPaidAction(formData: FormData) {
  const session = await requireRole(["ADMIN", "STAFF"]);
  const id = String(formData.get("orderId"));
  await markOrderPaid(id);
  await audit({ action: "order.paid", entity: "Order", entityId: id, staffId: session.user.id });
  revalidatePath("/admin/orders");
}

export async function fulfillAction(formData: FormData) {
  const session = await requireRole(["ADMIN", "STAFF"]);
  const id = String(formData.get("orderId"));
  await fulfillOrder(id, String(formData.get("credentials") ?? ""), String(formData.get("panelUrl") ?? "") || undefined);
  await audit({ action: "order.fulfilled", entity: "Order", entityId: id, staffId: session.user.id });
  revalidatePath("/admin/orders");
}

export async function provisionLiveAction(formData: FormData) {
  const session = await requireRole(["ADMIN"]);
  const serviceId = String(formData.get("serviceId"));
  const service = await db.service.findUnique({
    where: { id: serviceId },
    include: { user: true, package: true },
  });
  if (!service) return;
  const kind = resolveKind();
  const provider = getProvider(kind);
  const result = await provider.createAccount({
    serviceId,
    username: service.user.email.split("@")[0].replace(/[^a-z0-9]/gi, "").slice(0, 8) || "brixel",
    packageName: service.package.slug,
  });
  await db.service.update({
    where: { id: serviceId },
    data: {
      status: "ACTIVE",
      provider: kind,
      username: result.username,
      panelUrl: result.panelUrl,
      credentials: result.password ? `password: ${result.password}` : service.credentials,
      provisionedAt: new Date(),
    },
  });
  await audit({ action: "service.provisioned", entity: "Service", entityId: serviceId, staffId: session.user.id, meta: result });
  revalidatePath("/admin/orders");
}

export async function leadStatusAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await updateLeadStatus(String(formData.get("id")), String(formData.get("status")) as never);
  revalidatePath("/admin/leads");
}

export async function savePageAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await upsertPage({
    id: String(formData.get("id") || "") || undefined,
    slug: String(formData.get("slug")),
    title: String(formData.get("title")),
    content: String(formData.get("content")),
    seoTitle: String(formData.get("seoTitle") || "") || undefined,
    seoDescription: String(formData.get("seoDescription") || "") || undefined,
    published: formData.get("published") === "on",
  });
  revalidatePath("/admin/cms");
  redirect("/admin/cms");
}

export async function saveFaqAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await upsertFaq({
    id: String(formData.get("id") || "") || undefined,
    question: String(formData.get("question")),
    answer: String(formData.get("answer")),
    sortOrder: Number(formData.get("sortOrder") ?? 0),
    productId: String(formData.get("productId") || "") || null,
  });
  revalidatePath("/admin/cms");
}

export async function savePostAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await upsertPost({
    id: String(formData.get("id") || "") || undefined,
    slug: String(formData.get("slug")),
    title: String(formData.get("title")),
    excerpt: String(formData.get("excerpt")),
    content: String(formData.get("content")),
    publishedAt: formData.get("published") === "on" ? new Date() : null,
  });
  revalidatePath("/blog");
  revalidatePath("/admin/cms");
}

export async function ticketReplyAction(formData: FormData) {
  const session = await requireRole(["ADMIN", "STAFF"]);
  await replyTicket({
    ticketId: String(formData.get("ticketId")),
    userId: session.user.id,
    body: String(formData.get("body")),
    asStaff: true,
  });
  revalidatePath("/admin/tickets");
}

export async function ticketCloseAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await closeTicket(String(formData.get("ticketId")));
  revalidatePath("/admin/tickets");
}

export async function settingsAction(formData: FormData) {
  await requireRole(["ADMIN"]);
  for (const key of ["company.name", "company.currency", "status.message"]) {
    await setSetting(key, String(formData.get(key) ?? ""));
  }
  revalidatePath("/admin/settings");
  revalidatePath("/status");
}

export async function approveCancelAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await approveCancel(String(formData.get("serviceId")));
  revalidatePath("/admin/customers");
}

export async function upgradeAction(formData: FormData) {
  await requireRole(["ADMIN", "STAFF"]);
  await upgradeService(String(formData.get("serviceId")), String(formData.get("packageId")));
  revalidatePath("/admin/customers");
}

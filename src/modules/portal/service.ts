import { db } from "@/lib/db";

export async function listServices(userId: string) {
  return db.service.findMany({
    where: { userId },
    include: {
      package: { include: { product: true } },
      location: true,
      websites: true,
      mailboxes: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getService(id: string, userId?: string) {
  return db.service.findFirst({
    where: { id, ...(userId ? { userId } : {}) },
    include: {
      package: { include: { product: true, features: true } },
      location: true,
      websites: true,
      mailboxes: true,
      invoices: { orderBy: { createdAt: "desc" } },
      user: true,
      order: true,
    },
  });
}

export async function listCustomers() {
  return db.user.findMany({
    where: { role: "CLIENT" },
    include: { _count: { select: { services: true, orders: true, tickets: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function addWebsite(serviceId: string, domain: string) {
  return db.website.create({
    data: { serviceId, domain: domain.toLowerCase().trim(), sslStatus: "issued", status: "active" },
  });
}

export async function addMailbox(serviceId: string, address: string, forwardTo?: string) {
  return db.mailbox.create({
    data: { serviceId, address: address.toLowerCase().trim(), forwardTo },
  });
}

export async function addDomain(userId: string, name: string) {
  const expires = new Date();
  expires.setFullYear(expires.getFullYear() + 1);
  return db.domain.create({
    data: { userId, name: name.toLowerCase().trim(), expiresAt: expires },
  });
}

export async function listDomains(userId: string) {
  return db.domain.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
}

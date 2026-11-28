import { db } from "@/lib/db";

export async function getPage(slug: string) {
  return db.cmsPage.findUnique({ where: { slug } });
}

export async function listPages() {
  return db.cmsPage.findMany({ orderBy: { slug: "asc" } });
}

export async function upsertPage(data: {
  id?: string;
  slug: string;
  title: string;
  content: string;
  seoTitle?: string;
  seoDescription?: string;
  published: boolean;
}) {
  if (data.id) return db.cmsPage.update({ where: { id: data.id }, data });
  return db.cmsPage.create({ data });
}

export async function getBlock(key: string) {
  return db.cmsBlock.findUnique({ where: { key } });
}

export async function listFaqs(productId?: string) {
  return db.faq.findMany({
    where: productId ? { productId } : undefined,
    include: { product: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function upsertFaq(data: {
  id?: string;
  productId?: string | null;
  question: string;
  answer: string;
  sortOrder: number;
}) {
  if (data.id) return db.faq.update({ where: { id: data.id }, data });
  return db.faq.create({ data });
}

export async function listPosts(publishedOnly = true) {
  return db.blogPost.findMany({
    where: publishedOnly ? { publishedAt: { not: null } } : undefined,
    orderBy: { createdAt: "desc" },
  });
}

export async function getPost(slug: string) {
  return db.blogPost.findUnique({ where: { slug } });
}

export async function upsertPost(data: {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  publishedAt?: Date | null;
}) {
  if (data.id) return db.blogPost.update({ where: { id: data.id }, data });
  return db.blogPost.create({ data });
}

export async function createLead(data: {
  type: "CONTACT" | "MIGRATION" | "SALES";
  name: string;
  email: string;
  message: string;
}) {
  return db.lead.create({ data });
}

export async function listLeads() {
  return db.lead.findMany({ orderBy: { createdAt: "desc" }, include: { assignee: true } });
}

export async function updateLeadStatus(id: string, status: "NEW" | "CONTACTED" | "CLOSED") {
  return db.lead.update({ where: { id }, data: { status } });
}

import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export async function listProducts(activeOnly = true) {
  return db.product.findMany({
    where: activeOnly ? { isActive: true } : undefined,
    include: {
      packages: {
        where: activeOnly ? { isActive: true } : undefined,
        include: { features: { orderBy: { sortOrder: "asc" } }, cycles: { include: { cycle: true } } },
        orderBy: { sortOrder: "asc" },
      },
      locations: { include: { location: true } },
    },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getProductBySlug(slug: string) {
  return db.product.findUnique({
    where: { slug },
    include: {
      packages: {
        where: { isActive: true },
        include: { features: { orderBy: { sortOrder: "asc" } }, cycles: { include: { cycle: true } } },
        orderBy: { sortOrder: "asc" },
      },
      locations: { include: { location: true } },
      faqs: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function getPackageById(id: string) {
  return db.package.findUnique({
    where: { id },
    include: {
      product: true,
      features: { orderBy: { sortOrder: "asc" } },
      cycles: { include: { cycle: true } },
    },
  });
}

export async function listLocations(activeOnly = true) {
  return db.location.findMany({
    where: activeOnly ? { isActive: true } : undefined,
    include: { products: { include: { product: true } } },
    orderBy: { sortOrder: "asc" },
  });
}

export async function listOffers(activeOnly = true) {
  const now = new Date();
  return db.offer.findMany({
    where: activeOnly
      ? {
          isActive: true,
          AND: [
            { OR: [{ validFrom: null }, { validFrom: { lte: now } }] },
            { OR: [{ validTo: null }, { validTo: { gte: now } }] },
          ],
        }
      : undefined,
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function findOffer(code: string) {
  const offer = await db.offer.findUnique({
    where: { code: code.trim().toUpperCase() },
    include: { product: true },
  });
  if (!offer?.isActive) return null;
  const now = new Date();
  if (offer.validFrom && offer.validFrom > now) return null;
  if (offer.validTo && offer.validTo < now) return null;
  return offer;
}

export async function listBillingCycles() {
  return db.billingCycle.findMany({ orderBy: { months: "asc" } });
}

export async function upsertProduct(data: {
  id?: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  type: Prisma.ProductCreateInput["type"];
  isActive: boolean;
  sortOrder: number;
}) {
  if (data.id) {
    return db.product.update({
      where: { id: data.id },
      data: {
        slug: data.slug,
        name: data.name,
        tagline: data.tagline,
        description: data.description,
        type: data.type,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
      },
    });
  }
  return db.product.create({
    data: {
      slug: data.slug,
      name: data.name,
      tagline: data.tagline,
      description: data.description,
      type: data.type,
      isActive: data.isActive,
      sortOrder: data.sortOrder,
    },
  });
}

export async function upsertPackage(data: {
  id?: string;
  productId: string;
  slug: string;
  name: string;
  tagline: string;
  introPrice: number;
  renewalPrice: number;
  isPopular: boolean;
  isActive: boolean;
  sortOrder: number;
  features: Array<{ key: string; label: string; value: string }>;
  cycleIds: string[];
}) {
  const payload = {
    slug: data.slug,
    name: data.name,
    tagline: data.tagline,
    introPrice: data.introPrice,
    renewalPrice: data.renewalPrice,
    isPopular: data.isPopular,
    isActive: data.isActive,
    sortOrder: data.sortOrder,
    productId: data.productId,
  };

  const pkg = data.id
    ? await db.package.update({ where: { id: data.id }, data: payload })
    : await db.package.create({ data: payload });

  await db.packageFeature.deleteMany({ where: { packageId: pkg.id } });
  if (data.features.length) {
    await db.packageFeature.createMany({
      data: data.features.map((feature, index) => ({
        packageId: pkg.id,
        key: feature.key,
        label: feature.label,
        value: feature.value,
        sortOrder: index,
      })),
    });
  }

  await db.packageCycle.deleteMany({ where: { packageId: pkg.id } });
  if (data.cycleIds.length) {
    await db.packageCycle.createMany({
      data: data.cycleIds.map((cycleId) => ({ packageId: pkg.id, cycleId })),
    });
  }

  return pkg;
}

export async function upsertLocation(data: {
  id?: string;
  code: string;
  country: string;
  city: string;
  continent: string;
  latencyCopy: string;
  isActive: boolean;
  sortOrder: number;
  productIds: string[];
}) {
  const payload = {
    code: data.code,
    country: data.country,
    city: data.city,
    continent: data.continent,
    latencyCopy: data.latencyCopy,
    isActive: data.isActive,
    sortOrder: data.sortOrder,
  };
  const location = data.id
    ? await db.location.update({ where: { id: data.id }, data: payload })
    : await db.location.create({ data: payload });

  await db.productLocation.deleteMany({ where: { locationId: location.id } });
  if (data.productIds.length) {
    await db.productLocation.createMany({
      data: data.productIds.map((productId) => ({ productId, locationId: location.id })),
    });
  }
  return location;
}

export async function upsertOffer(data: {
  id?: string;
  code: string;
  name: string;
  discountPercent: number;
  discountAmount: number;
  validFrom?: Date | null;
  validTo?: Date | null;
  productId?: string | null;
  isActive: boolean;
}) {
  const payload = {
    code: data.code.trim().toUpperCase(),
    name: data.name,
    discountPercent: data.discountPercent,
    discountAmount: data.discountAmount,
    validFrom: data.validFrom ?? null,
    validTo: data.validTo ?? null,
    productId: data.productId || null,
    isActive: data.isActive,
  };
  if (data.id) return db.offer.update({ where: { id: data.id }, data: payload });
  return db.offer.create({ data: payload });
}

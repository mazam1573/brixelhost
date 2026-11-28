import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@brixelhost.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMeNow!";

  await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "BrixelHost Admin",
      role: "ADMIN",
      passwordHash: await bcrypt.hash(adminPassword, 12),
    },
  });

  // Demo client has a public password: only create it outside production unless asked.
  if (process.env.NODE_ENV !== "production" || process.env.SEED_DEMO_CLIENT === "1") await db.user.upsert({
    where: { email: "demo@brixelhost.com" },
    update: {},
    create: {
      email: "demo@brixelhost.com",
      name: "Demo Client",
      role: "CLIENT",
      passwordHash: await bcrypt.hash("DemoPass123!", 12),
    },
  });

  const cycles = await Promise.all(
    [
      { months: 1, label: "Monthly", discountPercent: 0 },
      { months: 12, label: "1 year", discountPercent: 15 },
      { months: 24, label: "2 years", discountPercent: 25 },
      { months: 48, label: "4 years", discountPercent: 35 },
    ].map((cycle) =>
      db.billingCycle.upsert({
        where: { months: cycle.months },
        update: cycle,
        create: cycle,
      }),
    ),
  );

  const locations = [
    { code: "us-dal", country: "United States", city: "Dallas", continent: "North America", latencyCopy: "Best for US and LATAM visitors.", sortOrder: 1 },
    { code: "us-ash", country: "United States", city: "Ashburn", continent: "North America", latencyCopy: "East Coast and transatlantic peering.", sortOrder: 2 },
    { code: "uk-man", country: "United Kingdom", city: "Manchester", continent: "Europe", latencyCopy: "UK and Ireland coverage.", sortOrder: 3 },
    { code: "de-fra", country: "Germany", city: "Frankfurt", continent: "Europe", latencyCopy: "Central EU exchange hub.", sortOrder: 4 },
    { code: "nl-ams", country: "Netherlands", city: "Amsterdam", continent: "Europe", latencyCopy: "Low-latency Western Europe.", sortOrder: 5 },
    { code: "lt-vno", country: "Lithuania", city: "Vilnius", continent: "Europe", latencyCopy: "Nordics and Eastern Europe.", sortOrder: 6 },
    { code: "sg-sin", country: "Singapore", city: "Singapore", continent: "Asia", latencyCopy: "APAC hub with strong peering.", sortOrder: 7 },
    { code: "in-bom", country: "India", city: "Mumbai", continent: "Asia", latencyCopy: "South Asia coverage.", sortOrder: 8 },
    { code: "pk-khi", country: "Pakistan", city: "Karachi", continent: "Asia", latencyCopy: "Local Pakistani traffic.", sortOrder: 9 },
    { code: "br-sao", country: "Brazil", city: "São Paulo", continent: "South America", latencyCopy: "LATAM origin for Portuguese traffic.", sortOrder: 10 },
  ];

  const locationRows: Array<{ id: string; code: string }> = [];
  for (const loc of locations) {
    locationRows.push(
      await db.location.upsert({
        where: { code: loc.code },
        update: loc,
        create: loc,
      }),
    );
  }

  const products = [
    {
      slug: "web-hosting",
      name: "Web Hosting",
      tagline: "NVMe shared hosting with free SSL, CDN, and honest renewals.",
      description:
        "Shared hosting for blogs, business sites, and stores. Every plan includes LiteSpeed-class caching, free SSL, off-site backups, and a location you choose at checkout.",
      type: "WEB_HOSTING" as const,
      sortOrder: 1,
      packages: [
        pkg("starter", "Starter", "One site, done properly.", 1.99, 3.99, false, 1, [
          f("websites", "Websites", "1"),
          f("storage", "NVMe storage", "10 GB"),
          f("emails", "Business emails", "10"),
          f("bandwidth", "Bandwidth", "Unmetered*"),
          f("ssl", "Free SSL", "Yes"),
          f("backups", "Backups", "Twice weekly"),
          f("nodejs", "Node.js apps", "No"),
        ]),
        pkg("pro", "Pro", "For small brands shipping weekly.", 3.99, 6.99, true, 2, [
          f("websites", "Websites", "5"),
          f("storage", "NVMe storage", "25 GB"),
          f("emails", "Business emails", "50"),
          f("bandwidth", "Bandwidth", "Unmetered*"),
          f("ssl", "Free SSL", "Yes"),
          f("domain", "Free domain", "1 year"),
          f("backups", "Backups", "Daily"),
          f("nodejs", "Node.js apps", "Yes"),
        ]),
        pkg("business", "Business", "Stores and membership sites.", 7.99, 11.99, false, 3, [
          f("websites", "Websites", "25"),
          f("storage", "NVMe storage", "50 GB"),
          f("emails", "Business emails", "100"),
          f("ssl", "Free SSL", "Wildcard"),
          f("cdn", "CDN", "Included"),
          f("nodejs", "Node.js apps", "Yes"),
        ]),
        pkg("agency", "Agency", "Client sites under one login.", 12.99, 16.99, false, 4, [
          f("websites", "Websites", "100"),
          f("storage", "NVMe storage", "200 GB"),
          f("emails", "Business emails", "Unlimited"),
          f("bandwidth", "Bandwidth", "Unlimited*"),
          f("nodejs", "Node.js apps", "Yes"),
        ]),
      ],
    },
    {
      slug: "wordpress-hosting",
      name: "WordPress Hosting",
      tagline: "Managed WordPress with staging, object cache, and automatic updates.",
      description:
        "The same NVMe platform, tuned for WordPress query patterns. Staging, Redis-style object cache, and core updates on a schedule you control.",
      type: "WORDPRESS" as const,
      sortOrder: 2,
      packages: [
        pkg("wp-starter", "WP Starter", "Blogs and portfolios.", 1.99, 3.99, false, 1, [
          f("websites", "WordPress sites", "1"),
          f("storage", "NVMe storage", "10 GB"),
          f("staging", "Staging", "Yes"),
        ]),
        pkg("wp-pro", "WP Pro", "Publishers and small stores.", 4.49, 7.49, true, 2, [
          f("websites", "WordPress sites", "5"),
          f("storage", "NVMe storage", "30 GB"),
          f("staging", "Staging", "Yes"),
          f("cdn", "CDN", "Included"),
        ]),
        pkg("wp-business", "WP Business", "WooCommerce-ready.", 8.99, 12.99, false, 3, [
          f("websites", "WordPress sites", "15"),
          f("storage", "NVMe storage", "80 GB"),
          f("ssl", "Wildcard SSL", "Yes"),
        ]),
        pkg("wp-agency", "WP Agency", "Many sites, one bill.", 13.99, 17.99, false, 4, [
          f("websites", "WordPress sites", "100"),
          f("storage", "NVMe storage", "200 GB"),
        ]),
      ],
    },
    {
      slug: "vps-hosting",
      name: "VPS Hosting",
      tagline: "KVM slices with full root, NVMe, and a location picker.",
      description:
        "Isolated KVM virtual machines. Choose cores, RAM, and region. Unmanaged by default; add managed support later from the client area.",
      type: "VPS" as const,
      sortOrder: 3,
      packages: [
        pkg("kvm-1", "KVM 1", "APIs and small apps.", 9.99, 12.99, false, 1, [
          f("cpu", "vCPU", "1"),
          f("ram", "RAM", "2 GB"),
          f("storage", "NVMe", "40 GB"),
          f("bandwidth", "Bandwidth", "4 TB"),
          f("root", "Root access", "Yes"),
        ]),
        pkg("kvm-2", "KVM 2", "Production web apps.", 16.99, 19.99, true, 2, [
          f("cpu", "vCPU", "2"),
          f("ram", "RAM", "4 GB"),
          f("storage", "NVMe", "80 GB"),
          f("bandwidth", "Bandwidth", "8 TB"),
        ]),
        pkg("kvm-4", "KVM 4", "Databases and CI.", 28.99, 32.99, false, 3, [
          f("cpu", "vCPU", "4"),
          f("ram", "RAM", "8 GB"),
          f("storage", "NVMe", "160 GB"),
        ]),
        pkg("kvm-8", "KVM 8", "Heavier SaaS workloads.", 49.99, 54.99, false, 4, [
          f("cpu", "vCPU", "8"),
          f("ram", "RAM", "16 GB"),
          f("storage", "NVMe", "320 GB"),
        ]),
      ],
    },
    {
      slug: "cloud-hosting",
      name: "Cloud Hosting",
      tagline: "Guaranteed CPU and RAM without becoming a sysadmin.",
      description:
        "Container-isolated resources at a shared-hosting workflow. For stores and agencies that outgrew noisy neighbors.",
      type: "CLOUD" as const,
      sortOrder: 4,
      packages: [
        pkg("cloud-start", "Cloud Start", "Isolated entry plan.", 14.99, 18.99, false, 1, [
          f("cpu", "Dedicated vCPU", "1"),
          f("ram", "RAM", "2 GB"),
          f("storage", "NVMe", "80 GB"),
        ]),
        pkg("cloud-pro", "Cloud Pro", "Agencies and busy stores.", 24.99, 29.99, true, 2, [
          f("cpu", "Dedicated vCPU", "2"),
          f("ram", "RAM", "4 GB"),
          f("storage", "NVMe", "160 GB"),
        ]),
        pkg("cloud-max", "Cloud Max", "High-traffic properties.", 44.99, 49.99, false, 3, [
          f("cpu", "Dedicated vCPU", "4"),
          f("ram", "RAM", "8 GB"),
          f("storage", "NVMe", "320 GB"),
        ]),
      ],
    },
    {
      slug: "reseller-hosting",
      name: "Reseller Hosting",
      tagline: "White-label accounts for agencies and freelancers.",
      description:
        "Create client accounts under your brand. Nameservers, billing, and support stay yours. Provisioning is fulfilled by BrixelHost until your own WHM node is connected.",
      type: "RESELLER" as const,
      sortOrder: 5,
      packages: [
        pkg("reseller-start", "Reseller Start", "First five clients.", 19.99, 24.99, false, 1, [
          f("accounts", "cPanel accounts", "25"),
          f("storage", "NVMe", "100 GB"),
        ]),
        pkg("reseller-pro", "Reseller Pro", "Growing agencies.", 39.99, 44.99, true, 2, [
          f("accounts", "cPanel accounts", "100"),
          f("storage", "NVMe", "300 GB"),
        ]),
      ],
    },
    {
      slug: "email",
      name: "Business Email",
      tagline: "Mailboxes on your domain, with SPF, DKIM, and DMARC done for you.",
      description: "Professional email that matches your domain. Included with hosting or sold on its own.",
      type: "EMAIL" as const,
      sortOrder: 6,
      packages: [
        pkg("mail-10", "Mail 10", "Small teams.", 1.49, 1.49, false, 1, [
          f("mailboxes", "Mailboxes", "10"),
          f("storage", "Storage", "10 GB"),
        ]),
        pkg("mail-unlimited", "Mail Unlimited", "Whole company.", 4.99, 4.99, true, 2, [
          f("mailboxes", "Mailboxes", "Unlimited*"),
          f("storage", "Storage", "50 GB"),
        ]),
      ],
    },
    {
      slug: "domains",
      name: "Domains",
      tagline: "Search, register, and keep DNS next to your hosting.",
      description: "Register or transfer a domain. WHOIS privacy included on eligible extensions.",
      type: "DOMAIN" as const,
      sortOrder: 7,
      packages: [
        pkg("com", ".com", "The default for brands.", 13.99, 16.99, true, 1, [f("privacy", "WHOIS privacy", "Included")]),
        pkg("net", ".net", "Classic alternative.", 14.99, 17.99, false, 2, [f("privacy", "WHOIS privacy", "Included")]),
        pkg("org", ".org", "For organisations.", 12.99, 15.99, false, 3, [f("privacy", "WHOIS privacy", "Included")]),
      ],
    },
    {
      slug: "ssl",
      name: "SSL Certificates",
      tagline: "Free DV on every hosting plan. Paid OV, EV, and wildcard when you need a warranty.",
      description: "Domain-validated certificates are free with hosting. Organisation and wildcard certs are listed here.",
      type: "SSL" as const,
      sortOrder: 8,
      packages: [
        pkg("dv", "Free DV", "Auto-issued with hosting.", 0, 0, true, 1, [f("type", "Validation", "Domain")]),
        pkg("wildcard", "Wildcard", "Cover every subdomain.", 79.99, 79.99, false, 2, [f("type", "Validation", "Domain")]),
      ],
    },
  ];

  const productIds: string[] = [];
  for (const product of products) {
    const row = await db.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        tagline: product.tagline,
        description: product.description,
        type: product.type,
        sortOrder: product.sortOrder,
        isActive: true,
      },
      create: {
        slug: product.slug,
        name: product.name,
        tagline: product.tagline,
        description: product.description,
        type: product.type,
        sortOrder: product.sortOrder,
      },
    });
    productIds.push(row.id);

    for (const pack of product.packages) {
      const saved = await db.package.upsert({
        where: { productId_slug: { productId: row.id, slug: pack.slug } },
        update: {
          name: pack.name,
          tagline: pack.tagline,
          introPrice: pack.introPrice,
          renewalPrice: pack.renewalPrice,
          isPopular: pack.isPopular,
          sortOrder: pack.sortOrder,
        },
        create: {
          productId: row.id,
          slug: pack.slug,
          name: pack.name,
          tagline: pack.tagline,
          introPrice: pack.introPrice,
          renewalPrice: pack.renewalPrice,
          isPopular: pack.isPopular,
          sortOrder: pack.sortOrder,
        },
      });
      await db.packageFeature.deleteMany({ where: { packageId: saved.id } });
      await db.packageFeature.createMany({
        data: pack.features.map((feature, index) => ({
          packageId: saved.id,
          ...feature,
          sortOrder: index,
        })),
      });
      await db.packageCycle.deleteMany({ where: { packageId: saved.id } });
      await db.packageCycle.createMany({
        data: cycles.map((cycle) => ({ packageId: saved.id, cycleId: cycle.id })),
      });
    }
  }

  await db.productLocation.deleteMany();
  await db.productLocation.createMany({
    data: productIds.flatMap((productId) =>
      locationRows.map((location) => ({ productId, locationId: location.id })),
    ),
  });

  await db.offer.upsert({
    where: { code: "LAUNCH35" },
    update: { isActive: true, discountPercent: 35, name: "Launch 35%" },
    create: {
      code: "LAUNCH35",
      name: "Launch 35%",
      discountPercent: 35,
      isActive: true,
    },
  });

  await db.addOn.createMany({
    data: [
      { slug: "extra-ip", name: "Extra IPv4", description: "Additional dedicated IPv4 address.", price: 3 },
      { slug: "daily-backup", name: "Daily backups", description: "Restore any of the last 14 days.", price: 2.5 },
    ],
    skipDuplicates: true,
  });

  const legal: Array<[string, string, string]> = [
    ["privacy", "Privacy policy", privacyCopy()],
    ["tos", "Terms of service", tosCopy()],
    ["refund", "Refund policy", refundCopy()],
    ["sla", "Service level agreement", slaCopy()],
    ["fair-use", "Fair use policy", fairUseCopy()],
  ];
  for (const [slug, title, content] of legal) {
    await db.cmsPage.upsert({
      where: { slug },
      update: { title, content, published: true },
      create: { slug, title, content, published: true, seoTitle: `${title} | BrixelHost` },
    });
  }

  await db.faq.deleteMany();
  await db.faq.createMany({
    data: [
      { question: "Is the renewal price the same as the intro price?", answer: "No. Every card shows both. Intro is what you pay for the first term; renewal is what the service costs after that.", sortOrder: 1 },
      { question: "Can I pick a server location?", answer: "Yes. Locations are listed on each product and at checkout. Relocations after signup are handled as a migration ticket.", sortOrder: 2 },
      { question: "Do you provision instantly?", answer: "Payments create an order immediately. Until our own nodes are connected, an operator fulfills the account and emails credentials — usually the same business day.", sortOrder: 3 },
      { question: "Is migration free?", answer: "Standard control-panel to control-panel moves are free. Open a migration lead from /migrate.", sortOrder: 4 },
      { question: "What is the uptime SLA?", answer: "99.99% measured monthly at the edge, with service credits. See /legal/sla.", sortOrder: 5 },
    ],
  });

  await db.blogPost.upsert({
    where: { slug: "why-honest-renewals" },
    update: {},
    create: {
      slug: "why-honest-renewals",
      title: "Why BrixelHost prints the renewal price on the card",
      excerpt: "Intro discounts are fine. Hiding year-two pricing is not. Here is how we bill.",
      content: "<p>Most hosts sell the first year and monetise the fifth. We print both prices on every plan card so you can compare three-year cost, not a headline rate.</p>",
      publishedAt: new Date(),
    },
  });

  await db.setting.upsert({
    where: { key: "company.name" },
    update: { value: "BrixelHost" },
    create: { key: "company.name", value: "BrixelHost" },
  });
  await db.setting.upsert({
    where: { key: "company.currency" },
    update: { value: "USD" },
    create: { key: "company.currency", value: "USD" },
  });
  await db.setting.upsert({
    where: { key: "status.message" },
    update: { value: "All systems operational" },
    create: { key: "status.message", value: "All systems operational" },
  });

  console.log("Seed complete.");
  // Never print a password that came from the environment (it would land in build logs).
  console.log(`Admin: ${adminEmail}${process.env.SEED_ADMIN_PASSWORD ? "" : " / ChangeMeNow!"}`);
  if (process.env.NODE_ENV !== "production" || process.env.SEED_DEMO_CLIENT === "1") {
    console.log("Demo client: demo@brixelhost.com / DemoPass123!");
  }
}

function pkg(
  slug: string,
  name: string,
  tagline: string,
  introPrice: number,
  renewalPrice: number,
  isPopular: boolean,
  sortOrder: number,
  features: ReturnType<typeof f>[],
) {
  return { slug, name, tagline, introPrice, renewalPrice, isPopular, sortOrder, features };
}

function f(key: string, label: string, value: string) {
  return { key, label, value };
}

function privacyCopy() {
  return "<p>BrixelHost collects account, billing, and support data to provide hosting. We do not sell personal data. Contact privacy@brixelhost.com for access or deletion requests.</p>";
}
function tosCopy() {
  return "<p>By creating an account you agree to acceptable use, timely payment, and the fair use policy. We may suspend services for abuse, unpaid invoices, or legal requests.</p>";
}
function refundCopy() {
  return "<p>Shared, WordPress, and cloud hosting include a 30-day money-back window. VPS includes 7 days. Domain registrations and SSL are not refundable once submitted to the registry or CA.</p>";
}
function slaCopy() {
  return "<p>Network uptime target is 99.99% monthly, excluding announced maintenance with 72 hours notice. Credits are applied automatically to the next invoice if we miss the target.</p>";
}
function fairUseCopy() {
  return "<p>Unmetered and unlimited features cover ordinary websites. File distribution, bulk mail, mining, and open proxies are not permitted. Soft limits are enforced after notice, not surprise disconnects.</p>";
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-4xl font-semibold">Built for people who outgrew cheap-year-one hosting</h1>
      <p className="mt-5 text-lg leading-8 text-slate-600">
        BrixelHost is a hosting company that sells web, WordPress, VPS, cloud, domains, and email from one catalog.
        Packages, locations, and offers are managed in admin so the storefront never lies about price.
      </p>
      <p className="mt-4 leading-7 text-slate-600">
        Infrastructure is provisioned in phases. Today the storefront, billing, and client area are live. Server
        creation is fulfilled by operators until cPanel/WHM or Virtualizor is connected — same screens, real adapters later.
      </p>
    </div>
  );
}

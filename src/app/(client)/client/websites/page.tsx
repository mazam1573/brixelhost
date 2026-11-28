import { auth } from "@/lib/auth";
import { listServices } from "@/modules/portal/service";
import { addWebsiteAction } from "../actions";
import { Input, Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function WebsitesPage() {
  const session = await auth();
  const services = await listServices(session!.user.id);
  const sites = services.flatMap((service) =>
    service.websites.map((site) => ({ ...site, packageName: service.package.name })),
  );
  return (
    <div>
      <h1 className="text-2xl font-semibold">Websites</h1>
      <p className="mt-1 text-sm text-slate-500">
        PHP/Node version, SSL, and backups will call the provisioning adapter in Release 5. You can register sites now.
      </p>
      <ul className="mt-6 space-y-3">
        {sites.map((site) => (
          <li key={site.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-semibold">{site.domain}</p>
            <p className="text-sm text-slate-500">
              PHP {site.phpVersion} · SSL {site.sslStatus} · {site.packageName}
            </p>
          </li>
        ))}
      </ul>
      {services.length ? (
        <form action={addWebsiteAction} className="mt-8 max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
          <Label>Service</Label>
          <Select name="serviceId">
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.package.name}
              </option>
            ))}
          </Select>
          <Label>Domain</Label>
          <Input name="domain" placeholder="example.com" required />
          <Button type="submit">Add website</Button>
        </form>
      ) : null}
    </div>
  );
}

import { auth } from "@/lib/auth";
import { listDomains } from "@/modules/portal/service";
import { addDomainAction } from "../actions";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export default async function DomainsPage() {
  const session = await auth();
  const domains = await listDomains(session!.user.id);
  return (
    <div>
      <h1 className="text-2xl font-semibold">Domains</h1>
      <p className="mt-1 text-sm text-slate-500">
        Registrar API comes later. Nameservers: ns1.brixelhost.com / ns2.brixelhost.com
      </p>
      <ul className="mt-6 space-y-3">
        {domains.map((domain) => (
          <li key={domain.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-semibold">{domain.name}</p>
            <p className="text-sm text-slate-500">
              {domain.status}
              {domain.expiresAt ? ` · expires ${formatDate(domain.expiresAt)}` : ""}
            </p>
          </li>
        ))}
      </ul>
      <form action={addDomainAction} className="mt-8 max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <Label>Domain name</Label>
        <Input name="name" placeholder="brand.com" required />
        <Button type="submit">Attach domain</Button>
      </form>
    </div>
  );
}

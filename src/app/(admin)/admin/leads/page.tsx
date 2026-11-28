import { listLeads } from "@/modules/cms/service";
import { leadStatusAction } from "../actions";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export default async function LeadsPage() {
  const leads = await listLeads();
  return (
    <div>
      <h1 className="text-2xl font-semibold">Leads</h1>
      <div className="mt-6 space-y-3">
        {leads.map((lead) => (
          <article key={lead.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {lead.name} · {lead.type}
                </p>
                <p className="text-sm text-slate-500">
                  {lead.email} · {formatDate(lead.createdAt)}
                </p>
              </div>
              <form action={leadStatusAction} className="flex gap-2">
                <input type="hidden" name="id" value={lead.id} />
                <Select name="status" defaultValue={lead.status}>
                  <option value="NEW">NEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="CLOSED">CLOSED</option>
                </Select>
                <Button size="sm" type="submit">
                  Save
                </Button>
              </form>
            </div>
            <p className="mt-3 text-sm text-slate-700">{lead.message}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

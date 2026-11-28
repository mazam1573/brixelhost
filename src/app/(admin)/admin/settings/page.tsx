import { getSettingsMap } from "@/lib/settings";
import { settingsAction } from "../actions";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { resolveKind } from "@/modules/provisioning";

export default async function SettingsPage() {
  const settings = await getSettingsMap(["company.name", "company.currency", "status.message"]);
  const kind = resolveKind();
  return (
    <form action={settingsAction} className="max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <div>
        <Label>Company name</Label>
        <Input name="company.name" defaultValue={settings["company.name"] ?? "BrixelHost"} />
      </div>
      <div>
        <Label>Default currency</Label>
        <Input name="company.currency" defaultValue={settings["company.currency"] ?? "USD"} />
      </div>
      <div>
        <Label>Status page message</Label>
        <Input name="status.message" defaultValue={settings["status.message"] ?? "All systems operational"} />
      </div>
      <p className="rounded-xl bg-slate-100 p-3 text-sm text-slate-600">
        Active provisioning adapter: <strong>{kind}</strong>. Set CPANEL_WHM_HOST and CPANEL_WHM_TOKEN to switch from
        MANUAL to CPANEL.
      </p>
      <Button type="submit">Save settings</Button>
    </form>
  );
}

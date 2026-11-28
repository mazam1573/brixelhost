import { ManualProvider } from "./manual";
import { CpanelProvider } from "./cpanel";
import { DirectAdminProvider, VirtualizorProvider } from "./placeholders";
import type { ProvisioningKind, ProvisioningProvider } from "./types";

const manual = new ManualProvider();
const cpanel = new CpanelProvider();
const directadmin = new DirectAdminProvider();
const virtualizor = new VirtualizorProvider();

export function getProvider(kind: ProvisioningKind = "MANUAL"): ProvisioningProvider {
  if (kind === "CPANEL" && process.env.CPANEL_WHM_HOST && process.env.CPANEL_WHM_TOKEN) {
    return cpanel;
  }
  if (kind === "DIRECTADMIN") return directadmin;
  if (kind === "VIRTUALIZOR") return virtualizor;
  return manual;
}

export function resolveKind(): ProvisioningKind {
  if (process.env.CPANEL_WHM_HOST && process.env.CPANEL_WHM_TOKEN) return "CPANEL";
  return "MANUAL";
}

export { ManualProvider, CpanelProvider, DirectAdminProvider, VirtualizorProvider };
export type { ProvisioningKind, ProvisioningProvider, ProvisionInput, ProvisionResult } from "./types";

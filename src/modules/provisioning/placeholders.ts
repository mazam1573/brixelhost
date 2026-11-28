import type { ProvisioningProvider, ProvisionInput, ProvisionResult } from "./types";

/** Placeholder until a DirectAdmin server is attached. */
export class DirectAdminProvider implements ProvisioningProvider {
  kind = "DIRECTADMIN" as const;

  async createAccount(input: ProvisionInput): Promise<ProvisionResult> {
    return {
      ok: false,
      username: input.username,
      message: "DirectAdmin adapter is registered but not configured.",
    };
  }
  async suspend() {}
  async unsuspend() {}
  async terminate() {}
  async resetPassword() {}
}

/** Placeholder until a Virtualizor / hypervisor API is attached. */
export class VirtualizorProvider implements ProvisioningProvider {
  kind = "VIRTUALIZOR" as const;

  async createAccount(input: ProvisionInput): Promise<ProvisionResult> {
    return {
      ok: false,
      username: input.username,
      message: "Virtualizor adapter is registered but not configured.",
    };
  }
  async suspend() {}
  async unsuspend() {}
  async terminate() {}
  async resetPassword() {}
}

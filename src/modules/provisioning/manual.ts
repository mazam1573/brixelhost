import type { ProvisioningProvider, ProvisionInput, ProvisionResult } from "./types";

export class ManualProvider implements ProvisioningProvider {
  kind = "MANUAL" as const;

  async createAccount(input: ProvisionInput): Promise<ProvisionResult> {
    return {
      ok: true,
      username: input.username,
      message: "Queued for manual fulfillment. An operator will attach credentials in admin.",
    };
  }

  async suspend() {}
  async unsuspend() {}
  async terminate() {}
  async resetPassword() {}
}

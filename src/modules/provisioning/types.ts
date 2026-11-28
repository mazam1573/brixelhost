export type ProvisioningKind = "MANUAL" | "CPANEL" | "DIRECTADMIN" | "VIRTUALIZOR";

export type ProvisionInput = {
  serviceId: string;
  username: string;
  domain?: string;
  password?: string;
  packageName?: string;
};

export type ProvisionResult = {
  ok: boolean;
  username: string;
  password?: string;
  panelUrl?: string;
  message: string;
  raw?: unknown;
};

export interface ProvisioningProvider {
  kind: ProvisioningKind;
  createAccount(input: ProvisionInput): Promise<ProvisionResult>;
  suspend(externalId: string): Promise<void>;
  unsuspend(externalId: string): Promise<void>;
  terminate(externalId: string): Promise<void>;
  resetPassword(externalId: string, password: string): Promise<void>;
}

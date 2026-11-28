import type { ProvisioningProvider, ProvisionInput, ProvisionResult } from "./types";

/**
 * WHM API 1 adapter. Activate by setting CPANEL_WHM_HOST + CPANEL_WHM_TOKEN.
 * Hostinger shared hosting cannot reach a private WHM box unless that API is public HTTPS.
 */
export class CpanelProvider implements ProvisioningProvider {
  kind = "CPANEL" as const;

  private get config() {
    const host = process.env.CPANEL_WHM_HOST;
    const user = process.env.CPANEL_WHM_USER ?? "root";
    const token = process.env.CPANEL_WHM_TOKEN;
    if (!host || !token) {
      throw new Error("CPANEL_WHM_HOST and CPANEL_WHM_TOKEN are required");
    }
    return { host: host.replace(/\/$/, ""), user, token };
  }

  private async call(path: string, params: Record<string, string>) {
    const { host, user, token } = this.config;
    const query = new URLSearchParams(params);
    const url = `${host}${path}?${query.toString()}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `WHM ${user}:${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(`WHM request failed (${response.status})`);
    }
    return response.json() as Promise<unknown>;
  }

  async createAccount(input: ProvisionInput): Promise<ProvisionResult> {
    const password = input.password ?? randomPassword();
    const raw = await this.call("/json-api/createacct", {
      api: "1",
      username: input.username.slice(0, 8),
      domain: input.domain ?? `${input.username}.brixelhost.com`,
      password,
      plan: input.packageName ?? "default",
    });
    return {
      ok: true,
      username: input.username.slice(0, 8),
      password,
      panelUrl: `${this.config.host}:2083`,
      message: "cPanel account created",
      raw,
    };
  }

  async suspend(username: string) {
    await this.call("/json-api/suspendacct", { api: "1", user: username });
  }

  async unsuspend(username: string) {
    await this.call("/json-api/unsuspendacct", { api: "1", user: username });
  }

  async terminate(username: string) {
    await this.call("/json-api/removeacct", { api: "1", user: username });
  }

  async resetPassword(username: string, password: string) {
    await this.call("/json-api/passwd", { api: "1", user: username, pass: password });
  }
}

function randomPassword() {
  return Array.from({ length: 16 }, () =>
    "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[
      Math.floor(Math.random() * 56)
    ],
  ).join("");
}

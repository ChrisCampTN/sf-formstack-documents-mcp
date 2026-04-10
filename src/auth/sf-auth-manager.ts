import { execFileSync } from "child_process";

export interface OrgCredentials {
  accessToken: string;
  instanceUrl: string;
  username: string;
}

export class SfAuthManager {
  private orgCache = new Map<string, OrgCredentials>();

  async getOrgCredentials(targetOrg: string): Promise<OrgCredentials> {
    const cached = this.orgCache.get(targetOrg);
    if (cached) return cached;

    const output = execFileSync(
      "sf",
      ["org", "display", "--target-org", targetOrg, "--json"],
      { encoding: "utf-8", timeout: 30000 }
    );

    const parsed = JSON.parse(output);
    const result = parsed.result;

    const creds: OrgCredentials = {
      accessToken: result.accessToken,
      instanceUrl: result.instanceUrl,
      username: result.username
    };

    this.orgCache.set(targetOrg, creds);
    return creds;
  }

  clearCache(): void {
    this.orgCache.clear();
  }

  clearOrg(targetOrg: string): void {
    this.orgCache.delete(targetOrg);
  }
}

import { execFileSync } from "child_process";

export interface OrgCredentials {
  accessToken: string;
  instanceUrl: string;
  username: string;
}

interface CachedCredentials {
  creds: OrgCredentials;
  cachedAt: number;
}

const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

export class SfAuthManager {
  private orgCache = new Map<string, CachedCredentials>();

  async getOrgCredentials(targetOrg: string): Promise<OrgCredentials> {
    const cached = this.orgCache.get(targetOrg);
    if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
      return cached.creds;
    }

    let output: string;
    try {
      output = execFileSync("sf", ["org", "display", "--target-org", targetOrg, "--json"], {
        encoding: "utf-8",
        timeout: 30000
      });
    } catch (e) {
      throw new Error(
        `Failed to get credentials for org "${targetOrg}". Is Salesforce CLI installed and authenticated? Run: sf org login web --alias ${targetOrg}`
      );
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(output);
    } catch {
      throw new Error(
        `sf org display returned invalid JSON for org "${targetOrg}". Is Salesforce CLI installed and up to date?`
      );
    }

    const result = parsed.result as Record<string, unknown> | undefined;
    if (!result?.accessToken || !result?.instanceUrl) {
      throw new Error(
        `sf org display did not return valid credentials for org "${targetOrg}". Run: sf org login web --alias ${targetOrg}`
      );
    }

    const creds: OrgCredentials = {
      accessToken: result.accessToken as string,
      instanceUrl: result.instanceUrl as string,
      username: (result.username as string) ?? ""
    };

    this.orgCache.set(targetOrg, { creds, cachedAt: Date.now() });
    return creds;
  }

  clearCache(): void {
    this.orgCache.clear();
  }

  clearOrg(targetOrg: string): void {
    this.orgCache.delete(targetOrg);
  }
}

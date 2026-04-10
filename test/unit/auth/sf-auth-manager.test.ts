import { describe, it, expect, vi, beforeEach } from "vitest";
import { SfAuthManager } from "../../../src/auth/sf-auth-manager.js";

vi.mock("child_process", () => ({
  execSync: vi.fn()
}));

import { execSync } from "child_process";

describe("SfAuthManager", () => {
  let auth: SfAuthManager;

  beforeEach(() => {
    auth = new SfAuthManager();
    vi.clearAllMocks();
  });

  it("extracts org credentials from sf org display", async () => {
    (execSync as any).mockReturnValue(
      JSON.stringify({
        result: {
          accessToken: "00D...",
          instanceUrl: "https://myorg.my.salesforce.com",
          username: "admin@myorg.com"
        }
      })
    );

    const creds = await auth.getOrgCredentials("MyOrg");

    expect(creds.accessToken).toBe("00D...");
    expect(creds.instanceUrl).toBe("https://myorg.my.salesforce.com");
    expect(creds.username).toBe("admin@myorg.com");
    expect(execSync).toHaveBeenCalledWith(
      "sf org display --target-org MyOrg --json",
      expect.objectContaining({ encoding: "utf-8" })
    );
  });

  it("caches credentials on second call", async () => {
    (execSync as any).mockReturnValue(
      JSON.stringify({
        result: {
          accessToken: "00D...",
          instanceUrl: "https://myorg.my.salesforce.com",
          username: "admin@myorg.com"
        }
      })
    );

    await auth.getOrgCredentials("MyOrg");
    await auth.getOrgCredentials("MyOrg");

    expect(execSync).toHaveBeenCalledTimes(1);
  });

  it("clears cache and retries on clearCache", async () => {
    (execSync as any).mockReturnValue(
      JSON.stringify({
        result: {
          accessToken: "00D...",
          instanceUrl: "https://myorg.my.salesforce.com",
          username: "admin@myorg.com"
        }
      })
    );

    await auth.getOrgCredentials("MyOrg");
    auth.clearCache();
    await auth.getOrgCredentials("MyOrg");

    expect(execSync).toHaveBeenCalledTimes(2);
  });
});

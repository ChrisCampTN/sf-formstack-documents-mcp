export class FormstackAuthManager {
  public readonly baseUrl = "https://www.webmerge.me/api";
  private readonly apiKey: string;
  private readonly apiSecret: string;

  constructor(apiKey: string, apiSecret: string) {
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;
  }

  getAuthHeader(): string {
    const credentials = Buffer.from(
      `${this.apiKey}:${this.apiSecret}`
    ).toString("base64");
    return `Basic ${credentials}`;
  }

  static fromEnv(): FormstackAuthManager | null {
    const key = process.env.FORMSTACK_DOCS_API_KEY;
    const secret = process.env.FORMSTACK_DOCS_API_SECRET;
    if (!key || !secret) return null;
    return new FormstackAuthManager(key, secret);
  }
}

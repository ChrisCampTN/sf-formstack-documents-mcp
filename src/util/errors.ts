interface ErrorPattern {
  pattern: RegExp;
  translate: (match: RegExpMatchArray, original: string) => string;
}

const ERROR_PATTERNS: ErrorPattern[] = [
  {
    pattern: /Invalid API Key/i,
    translate: () =>
      "Formstack API credentials invalid. Check FORMSTACK_DOCS_API_KEY and FORMSTACK_DOCS_API_SECRET environment variables."
  },
  {
    pattern: /INVALID_SESSION_ID/i,
    translate: () =>
      "Salesforce session expired. Run: sf org login web --alias <your-org>"
  },
  {
    pattern: /INVALID_TYPE.*webm__/i,
    translate: () =>
      "Formstack Documents managed package (webm__ namespace) not installed in this org."
  }
];

export function translateError(message: string): string {
  for (const { pattern, translate } of ERROR_PATTERNS) {
    const match = message.match(pattern);
    if (match) return translate(match, message);
  }
  return message;
}

const REDACTION_MARKER = '[REDACTED]';

const SECRET_PATTERNS: ReadonlyArray<{ name: string; regex: RegExp; replacement?: string }> = [
  {
    name: 'private_key_block',
    regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
    replacement: `[REDACTED_PRIVATE_KEY]`,
  },
  {
    name: 'openai_like_key',
    regex: /\bsk-[A-Za-z0-9_-]{16,}\b/g,
    replacement: `[REDACTED_API_KEY]`,
  },
  {
    name: 'github_token',
    regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{22,}\b/g,
    replacement: `[REDACTED_GITHUB_TOKEN]`,
  },
  {
    name: 'aws_access_key',
    regex: /\bAKIA[0-9A-Z]{16}\b/g,
    replacement: `[REDACTED_AWS_KEY]`,
  },
  {
    name: 'google_api_key',
    regex: /\bAIza[0-9A-Za-z_-]{30,}\b/g,
    replacement: `[REDACTED_GOOGLE_KEY]`,
  },
  {
    name: 'jwt_token',
    regex: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
    replacement: `[REDACTED_JWT]`,
  },
  {
    name: 'bearer_header',
    regex: /(Bearer\s+)[A-Za-z0-9._~+/=-]{16,}/gi,
    replacement: `$1${REDACTION_MARKER}`,
  },
  {
    name: 'key_value_secret',
    regex: /((?:password|passwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token)\s*[:=]\s*["']?)[^\s"',;]{8,}/gi,
    replacement: `$1${REDACTION_MARKER}`,
  },
];

export interface SecretScanResult {
  hasSecrets: boolean;
  matches: string[];
}

export function redactSecrets(input: string): string {
  let output = input;
  for (const pattern of SECRET_PATTERNS) {
    output = output.replace(pattern.regex, pattern.replacement ?? REDACTION_MARKER);
  }
  return output;
}

export function scanForSecrets(input: string): SecretScanResult {
  const matches: string[] = [];
  for (const pattern of SECRET_PATTERNS) {
    pattern.regex.lastIndex = 0;
    if (pattern.regex.test(input)) {
      matches.push(pattern.name);
    }
    pattern.regex.lastIndex = 0;
  }
  return {
    hasSecrets: matches.length > 0,
    matches,
  };
}

export function redactDeep<T>(value: T): T {
  if (typeof value === 'string') {
    return redactSecrets(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactDeep(item)) as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      out[key] = redactDeep(val);
    }
    return out as T;
  }
  return value;
}

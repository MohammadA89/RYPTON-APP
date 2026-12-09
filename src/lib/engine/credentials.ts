import { createRyptonClient, type RyptonClient } from "@/lib/engine/client";

/**
 * Auth-ready credential seam.
 *
 * Today the browser holds the API key. A future BFF can implement the same
 * interface with session cookies while scan pages keep calling `getClient()`.
 */
export interface EngineCredentials {
  readonly baseUrl: string;
  readonly apiKey: string;
}

export interface CredentialProvider {
  readonly getCredentials: () => EngineCredentials | null;
}

export function normalizeCredentials(
  credentials: EngineCredentials,
): EngineCredentials | null {
  const apiKey = credentials.apiKey.trim();
  if (!apiKey) return null;
  return {
    baseUrl: credentials.baseUrl.trim(),
    apiKey,
  };
}

export function createClientFromCredentials(
  credentials: EngineCredentials | null | undefined,
): RyptonClient | null {
  if (!credentials) return null;
  const normalized = normalizeCredentials(credentials);
  if (!normalized) return null;
  try {
    return createRyptonClient({
      baseUrl: normalized.baseUrl,
      apiKey: normalized.apiKey,
    });
  } catch {
    return null;
  }
}

export function browserSettingsCredentialProvider(getSettings: () => {
  apiBaseUrl: string;
  apiKey: string;
}): CredentialProvider {
  return {
    getCredentials: () =>
      normalizeCredentials({
        baseUrl: getSettings().apiBaseUrl,
        apiKey: getSettings().apiKey,
      }),
  };
}

/** Design note (BFF path): server holds `RYPTON_API_KEYS` secret; browser gets a short-lived session cookie; Route Handlers proxy `/v1` with the server key. Do not move secrets server-side without HTTPS and an updated threat model. */
export const BFF_CREDENTIAL_DESIGN =
  "Prefer server-held engine keys + short-lived session for production consumer deployments.";

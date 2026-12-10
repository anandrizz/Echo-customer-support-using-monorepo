"use node";

import {
  InfisicalSDK,
  InfisicalSDKError,
  InfisicalSDKRequestError,
} from "@infisical/sdk";

export type SecretValueResult = {
  SecretString?: string;
};

export type InfisicalConnectionTestResult = {
  ok: boolean;
  environment: string;
  error?: string;
};

type InfisicalConfig = {
  clientId: string;
  clientSecret: string;
  projectId: string;
  environment: string;
  siteUrl: string;
};

const DEFAULT_INFISICAL_SITE_URL = "https://app.infisical.com";
const DEFAULT_SECRET_PATH = "/";

let cachedClientPromise: Promise<InfisicalSDK> | null = null;

function getInfisicalConfig(): InfisicalConfig {
  const clientId = process.env.INFISICAL_UNIVERSAL_AUTH_CLIENT_ID?.trim();
  const clientSecret = process.env.INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET?.trim();
  const projectId = process.env.INFISICAL_PROJECT_ID?.trim();
  const environment = process.env.INFISICAL_ENVIRONMENT?.trim();
  const siteUrl =
    process.env.INFISICAL_SITE_URL?.trim() || DEFAULT_INFISICAL_SITE_URL;

  const missing: string[] = [];
  if (!clientId) missing.push("INFISICAL_UNIVERSAL_AUTH_CLIENT_ID");
  if (!clientSecret) missing.push("INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET");
  if (!projectId) missing.push("INFISICAL_PROJECT_ID");
  if (!environment) missing.push("INFISICAL_ENVIRONMENT");

  if (missing.length > 0) {
    throw new Error(
      `Missing required Infisical environment variables: ${missing.join(", ")}`,
    );
  }

  return {
    clientId: clientId!,
    clientSecret: clientSecret!,
    projectId: projectId!,
    environment: environment!,
    siteUrl,
  };
}

/**
 * Canonicalizes a secret name for Infisical (which forbids `/` and `:`).
 */
export function normalizeSecretName(secretName: string): string {
  const normalized = secretName.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
  if (!normalized) {
    throw new Error("Secret name must not be empty.");
  }
  return normalized;
}

/**
 * Canonical tenant secret name stored in both `plugins.secretName` and Infisical.
 */
export function buildTenantSecretName(
  organizationId: string,
  service: string,
): string {
  return normalizeSecretName(
    `TENANT_${organizationId}_${service.toUpperCase()}`,
  );
}

function invalidateCachedClient(): void {
  cachedClientPromise = null;
}

async function getAuthenticatedClient(): Promise<{
  client: InfisicalSDK;
  config: InfisicalConfig;
}> {
  const config = getInfisicalConfig();

  if (!cachedClientPromise) {
    cachedClientPromise = (async () => {
      const sdk = new InfisicalSDK({ siteUrl: config.siteUrl });
      await sdk.auth().universalAuth.login({
        clientId: config.clientId,
        clientSecret: config.clientSecret,
      });
      return sdk;
    })().catch((error) => {
      invalidateCachedClient();
      throw toSanitizedInfisicalError("Infisical authentication failed", error);
    });
  }

  const client = await cachedClientPromise;
  return { client, config };
}

function isNotFoundError(error: unknown): boolean {
  return (
    error instanceof InfisicalSDKRequestError && error.statusCode === 404
  );
}

function isUnauthorizedError(error: unknown): boolean {
  return (
    error instanceof InfisicalSDKRequestError && error.statusCode === 401
  );
}

function isCreateConflictError(error: unknown): boolean {
  if (!(error instanceof InfisicalSDKRequestError)) {
    return false;
  }
  if (error.statusCode === 409) {
    return true;
  }
  return (
    error.statusCode === 400 &&
    error.message.toLowerCase().includes("already exist")
  );
}

function toSanitizedInfisicalError(context: string, error: unknown): Error {
  if (error instanceof InfisicalSDKRequestError) {
    if (error.statusCode === 401) {
      return new Error(`${context}: Invalid or expired Infisical credentials (401).`);
    }
    if (error.statusCode === 403) {
      return new Error(`${context}: Insufficient Infisical permissions (403).`);
    }
    if (error.statusCode === 404) {
      return new Error(`${context}: Infisical secret, project, or environment not found (404).`);
    }
    if (error.statusCode === 429) {
      return new Error(`${context}: Infisical rate limit exceeded (429).`);
    }
    return new Error(`${context}: Infisical request failed (${error.statusCode}).`);
  }

  if (error instanceof InfisicalSDKError) {
    return new Error(`${context}: Infisical SDK error (${error.message}).`);
  }

  if (error instanceof Error) {
    return new Error(`${context}: ${error.message}`);
  }

  return new Error(`${context}: Unknown error.`);
}

async function withInfisicalAuthRetry<T>(
  operation: (
    client: InfisicalSDK,
    config: InfisicalConfig,
  ) => Promise<T>,
): Promise<T> {
  const { client, config } = await getAuthenticatedClient();
  try {
    return await operation(client, config);
  } catch (error) {
    if (isUnauthorizedError(error)) {
      invalidateCachedClient();
      const refreshed = await getAuthenticatedClient();
      return await operation(refreshed.client, refreshed.config);
    }
    throw error;
  }
}

export async function getSecretValue(
  secretName: string,
): Promise<SecretValueResult | null> {
  const normalizedName = normalizeSecretName(secretName);

  try {
    const secret = await withInfisicalAuthRetry((client, config) =>
      client.secrets().getSecret({
        projectId: config.projectId,
        environment: config.environment,
        secretPath: DEFAULT_SECRET_PATH,
        secretName: normalizedName,
      }),
    );

    return { SecretString: secret.secretValue };
  } catch (error) {
    if (isNotFoundError(error)) {
      return null;
    }
    throw toSanitizedInfisicalError("Failed to retrieve secret", error);
  }
}

export async function upsertSecret(
  secretName: string,
  secretValue: Record<string, unknown>,
): Promise<void> {
  const normalizedName = normalizeSecretName(secretName);
  const serializedValue = JSON.stringify(secretValue);

  try {
    await withInfisicalAuthRetry(async (client, config) => {
      try {
        await client.secrets().getSecret({
          projectId: config.projectId,
          environment: config.environment,
          secretPath: DEFAULT_SECRET_PATH,
          secretName: normalizedName,
        });

        await client.secrets().updateSecret(normalizedName, {
          projectId: config.projectId,
          environment: config.environment,
          secretPath: DEFAULT_SECRET_PATH,
          secretValue: serializedValue,
        });
      } catch (error) {
        if (!isNotFoundError(error)) {
          throw error;
        }

        try {
          await client.secrets().createSecret(normalizedName, {
            projectId: config.projectId,
            environment: config.environment,
            secretPath: DEFAULT_SECRET_PATH,
            secretValue: serializedValue,
          });
        } catch (createError) {
          if (!isCreateConflictError(createError)) {
            throw createError;
          }

          await client.secrets().updateSecret(normalizedName, {
            projectId: config.projectId,
            environment: config.environment,
            secretPath: DEFAULT_SECRET_PATH,
            secretValue: serializedValue,
          });
        }
      }
    });
  } catch (error) {
    throw toSanitizedInfisicalError("Failed to upsert secret", error);
  }
}

export async function deleteSecret(secretName: string): Promise<void> {
  const normalizedName = normalizeSecretName(secretName);

  try {
    await withInfisicalAuthRetry((client, config) =>
      client.secrets().deleteSecret(normalizedName, {
        projectId: config.projectId,
        environment: config.environment,
        secretPath: DEFAULT_SECRET_PATH,
      }),
    );
  } catch (error) {
    if (isNotFoundError(error)) {
      return;
    }
    throw toSanitizedInfisicalError("Failed to delete secret", error);
  }
}

export function parseSecretString<T = Record<string, unknown>>(
  secret: SecretValueResult | null | undefined,
): T | null {
  if (!secret || !secret.SecretString) {
    return null;
  }

  try {
    return JSON.parse(secret.SecretString) as T;
  } catch {
    throw new Error("Stored secret value is not valid JSON.");
  }
}

export async function testInfisicalConnection(): Promise<InfisicalConnectionTestResult> {
  const environment = process.env.INFISICAL_ENVIRONMENT?.trim() || "unknown";

  try {
    await withInfisicalAuthRetry((client, config) =>
      client.secrets().listSecrets({
        projectId: config.projectId,
        environment: config.environment,
        secretPath: DEFAULT_SECRET_PATH,
        viewSecretValue: false,
      }),
    );

    return {
      ok: true,
      environment,
    };
  } catch (error) {
    return {
      ok: false,
      environment,
      error: toSanitizedInfisicalError(
        "Infisical connection test failed",
        error,
      ).message,
    };
  }
}

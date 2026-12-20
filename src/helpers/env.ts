import type { Env, EnvSecretKey, ProviderConfig, AIProvider } from "../types";

export function readEnvSecret(env: Env, key: EnvSecretKey): string {
    if (!key) return "";
    const value = env[key];
    return typeof value === "string" ? value.trim() : "";
}

// todo: remove to services
export function createProviders(
    env: Env,
    providerConfigs: readonly ProviderConfig[],
): AIProvider[] {
    return providerConfigs.map((config) => {
        const { keyEnv, ...apiConfig } = config.api;

        return {
            name: config.name,
            model: config.model,
            api: {
                ...apiConfig,
                key: readEnvSecret(env, keyEnv),
            },
        };
    });
}

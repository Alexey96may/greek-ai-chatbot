import { describe, it, expect } from "vitest";
import type { Env, ProviderConfig } from "../types";
import { readEnvSecret, createProviders } from "./env";

function makeEnv(overrides: Partial<Env> = {}): Env {
    return {
        BOT_TOKEN: "test-bot-token",
        GEMINI_API_KEY: "  gemini-key \n",
        ALLOWED_CHAT_ID: "-100123456",
        GREEK_KV: {} as KVNamespace,
        ...overrides,
    };
}

describe("readEnvSecret", () => {
    it("returns trimmed string secret", () => {
        const env = makeEnv({ GROQ_API_KEY: "  groq-secret  " });

        expect(readEnvSecret(env, "GROQ_API_KEY")).toBe("groq-secret");
    });

    it("returns empty string for undefined secret", () => {
        const env = makeEnv({ GROQ_API_KEY: undefined });

        expect(readEnvSecret(env, "GROQ_API_KEY")).toBe("");
    });

    it("returns empty string for whitespace-only secret", () => {
        const env = makeEnv({ ZAI_API_KEY: "   \t\n  " });

        expect(readEnvSecret(env, "ZAI_API_KEY")).toBe("");
    });

    it("returns empty string for falsy key at runtime", () => {
        const env = makeEnv();

        expect(readEnvSecret(env, "" as never)).toBe("");
    });
});

describe("createProviders", () => {
    it("maps ProviderConfig into AIProvider with resolved keys and strips keyEnv", () => {
        const env = makeEnv({
            GEMINI_API_KEY: "  gem-123  ",
            GROQ_API_KEY: "groq-456",
        });

        const configs: readonly ProviderConfig[] = [
            {
                name: "gemini",
                api: {
                    keyEnv: "GEMINI_API_KEY",
                    baseURL: "https://example.test/v1",
                    timeOut: 5000,
                    maxRetries: 1,
                    attempts: 2,
                    codes: { rateLimits: [429] },
                },
                model: {
                    name: "gemini-flash",
                    maxTokens: 500,
                    temperature: 0.7,
                },
            },
            {
                name: "groq",
                api: {
                    keyEnv: "GROQ_API_KEY",
                    baseURL: "https://groq.test/v1",
                },
                model: {
                    name: "llama-test",
                },
            },
        ];

        const providers = createProviders(env, configs);

        expect(providers).toEqual([
            {
                name: "gemini",
                api: {
                    key: "gem-123",
                    baseURL: "https://example.test/v1",
                    timeOut: 5000,
                    maxRetries: 1,
                    attempts: 2,
                    codes: { rateLimits: [429] },
                },
                model: {
                    name: "gemini-flash",
                    maxTokens: 500,
                    temperature: 0.7,
                },
            },
            {
                name: "groq",
                api: {
                    key: "groq-456",
                    baseURL: "https://groq.test/v1",
                },
                model: {
                    name: "llama-test",
                },
            },
        ]);

        expect("keyEnv" in providers[0].api).toBe(false);
    });

    it("sets empty key when optional secret is missing", () => {
        const env = makeEnv({ ELEVENLABS_API_KEY: undefined });
        const configs: readonly ProviderConfig[] = [
            {
                name: "tts",
                api: {
                    keyEnv: "ELEVENLABS_API_KEY",
                    baseURL: "https://tts.test",
                },
                model: { name: "multilingual" },
            },
        ];

        const [provider] = createProviders(env, configs);

        expect(provider.api.key).toBe("");
    });

    it("does not mutate input configs or nested codes arrays", () => {
        const env = makeEnv({ GEMINI_API_KEY: "key-1" });
        const rateLimits = [429];
        const configs: readonly ProviderConfig[] = [
            {
                name: "gemini",
                api: {
                    keyEnv: "GEMINI_API_KEY",
                    baseURL: "https://example.test/v1",
                    codes: { rateLimits },
                },
                model: { name: "gemini-flash" },
            },
        ];
        const snapshot = structuredClone(configs);

        createProviders(env, configs);

        expect(configs).toEqual(snapshot);
    });
});

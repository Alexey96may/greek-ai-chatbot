import type { Env, AIProvider, ProviderConfig } from "../types";
import { createProviders } from "../helpers/env";
import {
    DEFAULT_CODES,
    VISION_DEFAULT_MAX_TOKENS,
    DEFAULT_TIMEOUT_MS,
} from "../constants/ai";

export const VISION_PROVIDER_CONFIGS: readonly ProviderConfig[] = [
    {
        name: "Z AI",
        api: {
            keyEnv: "ZAI_API_KEY",
            baseURL: "https://api.z.ai/api/paas/v4",
            timeOut: DEFAULT_TIMEOUT_MS,
            maxRetries: 0,
            attempts: 2,
            codes: DEFAULT_CODES,
        },
        model: {
            name: "glm-4.6v-flash",
            maxTokens: VISION_DEFAULT_MAX_TOKENS,
        },
    },
    {
        name: "Groq AI",
        api: {
            keyEnv: "GROQ_API_KEY",
            baseURL: "https://api.groq.com/openai/v1",
            timeOut: DEFAULT_TIMEOUT_MS,
            maxRetries: 0,
            attempts: 1,
            codes: DEFAULT_CODES,
        },
        model: {
            name: "qwen/qwen3.8-27b",
            maxTokens: VISION_DEFAULT_MAX_TOKENS,
        },
    },
];

export function createVisionProviders(env: Env): AIProvider[] {
    return createProviders(env, VISION_PROVIDER_CONFIGS);
}

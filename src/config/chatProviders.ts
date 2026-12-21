import type { Env, AIProvider, ProviderConfig } from "../types";
import { createProviders } from "../helpers/env";
import {
    DEFAULT_MAX_AI_TOKENS,
    DEFAULT_AI_TEMPERATURE,
    DEFAULT_CODES,
    GEMINI_MODEL,
    GROQ_MODEL,
} from "../constants/ai";

export const CHAT_PROVIDER_CONFIGS: readonly ProviderConfig[] = [
    {
        name: "gemini",
        api: {
            keyEnv: "GEMINI_API_KEY",
            baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
            codes: DEFAULT_CODES,
        },
        model: {
            name: GEMINI_MODEL,
            maxTokens: DEFAULT_MAX_AI_TOKENS,
            temperature: DEFAULT_AI_TEMPERATURE,
        },
    },
    {
        name: "groq",
        api: {
            keyEnv: "GROQ_API_KEY",
            baseURL: "https://api.groq.com/openai/v1",
            codes: DEFAULT_CODES,
        },
        model: {
            name: GROQ_MODEL,
            maxTokens: DEFAULT_MAX_AI_TOKENS,
            temperature: DEFAULT_AI_TEMPERATURE,
        },
    },
];

export function createChatProviders(env: Env): AIProvider[] {
    return createProviders(env, CHAT_PROVIDER_CONFIGS);
}

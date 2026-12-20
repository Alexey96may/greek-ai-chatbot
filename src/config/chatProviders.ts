import type { Env, AIProvider, ProviderConfig } from "../types";
import { createProviders } from "../helpers/env";
import {
    DEFAULT_MAX_AI_TOKENS,
    DEFAULT_AI_TEMPERATURE,
    DEFAULT_CODES,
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
            name: "gemini-3.5-flash-lite",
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
            name: "openai/gpt-oss-20b",
            maxTokens: DEFAULT_MAX_AI_TOKENS,
            temperature: DEFAULT_AI_TEMPERATURE,
        },
    },
];

export function createChatProviders(env: Env): AIProvider[] {
    return createProviders(env, CHAT_PROVIDER_CONFIGS);
}

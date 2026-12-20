// src/config/visionProviders.ts
import type { Env, VisionAIProvider } from "../types";

type VisionProviderConfig = Omit<VisionAIProvider, "api"> & {
  api: Omit<VisionAIProvider["api"], "key"> & {
    keyEnv: keyof Env; // "ZAI_API_KEY" | "GROQ_API_KEY"
  };
};

export const VISION_PROVIDER_CONFIGS: readonly VisionProviderConfig[] = [
  {
    name: "Z AI",
    api: {
      keyEnv: "ZAI_API_KEY" as keyof Env,
      baseURL: "https://api.z.ai/api/paas/v4",
      timeOut: 20000,
      maxRetries: 0,
      attempts: 2,
      codes: {
        rateLimits: [429],
        clientQueryErrors: [400, 401, 403],
        serverQueryErrors: [500, 502, 503, 504]
      }
    },
    model: {
      name: "glm-4.6v-flash",
      maxTokens: 200
    }
  },
  {
    name: "Groq AI",
    api: {
      keyEnv: "GROQ_API_KEY" as keyof Env,
      baseURL: "https://api.groq.com/openai/v1",
      timeOut: 20000,
      maxRetries: 0,
      attempts: 1
    },
    model: {
      name: "qwen/qwen3.8-27b",
      maxTokens: 200
    }
  }
];

export function createVisionProviders(env: Env): VisionAIProvider[] {
  return VISION_PROVIDER_CONFIGS.map(({ api: { keyEnv, ...apiRest }, ...rest }) => {
    const rawKey = env[keyEnv];
    const key = typeof rawKey === "string" ? rawKey : "";

    return {
      ...rest,
      api: {
        ...apiRest,
        key
      }
    };
  });
}

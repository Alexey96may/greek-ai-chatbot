export interface Env {
  BOT_TOKEN: string;
  GEMINI_API_KEY: string;
  GROQ_API_KEY?: string;
  ALLOWED_CHAT_ID: string;
  OWNER_ID?: string;
  ELEVENLABS_API_KEY?: string;
  ZAI_API_KEY?: string;
  GREEK_KV: KVNamespace;
}

export type Role = "system" | "user" | "assistant";

export interface VisionAIProvider {
  name: string;
  api: {
    key: string;
    baseURL: string;
    timeOut?: number;
    maxRetries?: number;
    attempts?: number;
    codes?: {
      rateLimits?: number[];
      clientQueryErrors?: number[];
      serverQueryErrors?: number[];
    };
  };
  model: {
    name: string;
    maxTokens?: number;
    temperature?: number;
  };
}

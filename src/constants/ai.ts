export const GEMINI_MODEL = "gemini-3.5-flash-lite";
export const GROQ_MODEL = "openai/gpt-oss-20b";

export const DEFAULT_AI_TEMPERATURE = 0.7;

export const VISION_RETRY_DELAY_MS = 1000;

export const DEFAULT_TIMEOUT_MS = 20000;

export const DEFAULT_MAX_AI_TOKENS = 500;
export const VISION_DEFAULT_MAX_TOKENS = 200;

export const DEFAULT_RATE_LIMIT_CODES = [429];
export const DEFAULT_CLIENT_ERROR_CODES = [400, 401, 403];
export const DEFAULT_SERVER_ERROR_CODES = [500, 502, 503, 504];

export const DEFAULT_CODES = {
    rateLimits: [...DEFAULT_RATE_LIMIT_CODES],
    clientQueryErrors: [...DEFAULT_CLIENT_ERROR_CODES],
    serverQueryErrors: [...DEFAULT_SERVER_ERROR_CODES],
};

export const TYPING_DELAY_MIN_MS = 500;
export const TYPING_DELAY_MAX_MS = 3000;
export const TYPING_DELAY_PER_CHAR_MS = 20;

export const TYPING_RELOAD_INTERVAL_MS = 4000;

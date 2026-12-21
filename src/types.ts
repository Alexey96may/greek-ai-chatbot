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
export type TelegramAction = "typing" | "record_voice";

export interface AIProvider {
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

export type EnvSecretKey = {
    [K in keyof Env]: Env[K] extends string | undefined ? K : never;
}[keyof Env];

export type ApiConfig = Omit<AIProvider["api"], "key"> & {
    keyEnv: EnvSecretKey;
};

export interface ProviderConfig {
    name: string;
    api: ApiConfig;
    model: AIProvider["model"];
}

export type TtsProviderKind = "elevenlabs";

export interface TtsVoiceSettings {
    stability?: number;
    similarity_boost?: number;
    style?: number;
    use_speaker_boost?: boolean;
}

export interface TtsProviderConfig {
    id: string;
    name: string;
    kind: TtsProviderKind;
    keyEnv: EnvSecretKey;
    url: string;
    modelId: string;
    voiceSettings?: TtsVoiceSettings;
    timeoutMs?: number;
}

import type { Env, TtsProviderConfig } from "../types";
import { DEFAULT_TIMEOUT_MS } from "../constants/ai";

export const TTS_PROVIDER_CONFIGS: readonly TtsProviderConfig[] = [
    {
        id: "elevenlabs-default",
        name: "ElevenLabs",
        kind: "elevenlabs",
        keyEnv: "ELEVENLABS_API_KEY",
        url: "https://api.elevenlabs.io/v1/text-to-speech/YOUR_VOICE_ID",
        modelId: "eleven_multilingual_v2",
        voiceSettings: {
            stability: 0.5,
            similarity_boost: 0.75,
        },
        timeoutMs: DEFAULT_TIMEOUT_MS,
    },
];

import type { Bot } from "grammy";
import type { Env, TtsProviderConfig } from "../types";
import { notifyOwner } from "../helpers/notify";
import { TTS_PROVIDER_CONFIGS } from "../config/ttsProviders";
import { readEnvSecret } from "../helpers/env";
import { getErrorMessage } from "../helpers/errors";

export async function textToSpeech(
    env: Env,
    text: string,
    bot?: Bot,
    configs: readonly TtsProviderConfig[] = TTS_PROVIDER_CONFIGS,
): Promise<Uint8Array | null> {
    const errors: string[] = [];
    let configuredCount = 0;

    for (const config of configs) {
        const apiKey = readEnvSecret(env, config.keyEnv);
        if (!apiKey) {
            console.log(`[TTS] ${config.name} is not configured`);
            continue;
        }

        configuredCount++;

        try {
            console.log(`[TTS] Synthesizing via ${config.name}...`);

            const controller = new AbortController();
            const timeoutId = setTimeout(
                () => controller.abort(),
                config.timeoutMs ?? 20000,
            );

            let response: Response;
            try {
                response = await fetch(config.url, {
                    method: "POST",
                    headers: {
                        "xi-api-key": apiKey,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        text,
                        model_id: config.modelId,
                        voice_settings: config.voiceSettings,
                    }),
                    signal: controller.signal,
                });
            } finally {
                clearTimeout(timeoutId);
            }

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errText}`);
            }

            const buffer = await response.arrayBuffer();
            return new Uint8Array(buffer);
        } catch (err) {
            const message = getErrorMessage(err);
            console.error(`[TTS] ${config.name} error:`, message);

            if (bot) {
                try {
                    await notifyOwner(bot, env, `tts:${config.name}`, message);
                } catch (notifyErr) {
                    console.error("[TTS] Failed to notify owner:", notifyErr);
                }
            }

            errors.push(`${config.name}: ${message}`);
        }
    }

    if (configuredCount === 0) {
        console.warn("[TTS] No TTS providers configured");
        return null;
    }

    const summary = errors.join(" | ");
    console.error(`[TTS] All TTS providers failed: ${summary}`);

    if (bot) {
        try {
            await notifyOwner(bot, env, "tts:all", summary);
        } catch (notifyErr) {
            console.error("[TTS] Failed to notify owner:", notifyErr);
        }
    }

    return null;
}

import type { Bot } from "grammy";
import type { Env } from "../types";
import { notifyOwner } from "../helpers/notify";
import { VOICE_AI_ID, VOICE_AI_API_URL, VOICE_AI_SETTINGS } from "../constants/ai";

export async function textToSpeech(
  env: Env,
  text: string,
  bot?: Bot
): Promise<Uint8Array | null> {
  if (!env.ELEVENLABS_API_KEY) {
    console.log("[TTS] ELEVENLABS_API_KEY не настроен");
    return null;
  }

  try {
    const response = await fetch(VOICE_AI_API_URL, {
      method: "POST",
      headers: {
        "xi-api-key": env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text,
        model_id: VOICE_AI_ID,
        voice_settings: VOICE_AI_SETTINGS
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error(`[TTS] ElevenLabs error: ${response.status} ${err}`);
      if (bot)
        await notifyOwner(bot, env, "tts:elevenlabs", `${response.status} ${err}`);
      return null;
    }

    const buffer = await response.arrayBuffer();
    return new Uint8Array(buffer);
  } catch (err) {
    console.error("[TTS] Ошибка:", err);
    return null;
  }
}

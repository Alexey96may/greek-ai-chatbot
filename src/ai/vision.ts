import type { Bot } from "grammy";
import OpenAI from "openai";
import type { Env, VisionAIProvider } from "../types";
import { notifyOwner } from "../helpers/notify";
import { VISION_MODEL_PROMPT } from "../prompts/vision";
import { createVisionProviders } from "../config/visionProviders";

export async function askAIWithImage(
  env: Env,
  imageBase64: string,
  mimeType: string = "image/jpeg",
  bot?: Bot
): Promise<string | null> {
  const aiProviders = createVisionProviders(env);

  for (const ai of aiProviders) {
    console.log(`[Vision] Пробую ${ai.name} ...`);

    const result = await tryVisionAI(ai, imageBase64, mimeType);

    if (result) {
      return result;
    }

    console.log(`[Vision] ${ai.name} не сработал, переключаюсь на следующего`);
  }

  console.error("[Vision] Все vision-провайдеры недоступны");

  if (bot) {
    try {
      await notifyOwner(bot, env, "vision:all", "Все vision-провайдеры недоступны");
    } catch (err) {
      console.error("[Vision] Не удалось уведомить владельца:", err);
    }
  }

  return null;
}

async function tryVisionAI(
  ai: VisionAIProvider,
  imageBase64: string,
  mimeType: string = "image/jpeg"
): Promise<string | null> {
  if (!ai.api.key) {
    console.log(`[Vision] ${ai.name} не настроен`);
    return null;
  }

  const client = new OpenAI({
    apiKey: ai.api.key,
    baseURL: ai.api.baseURL,
    timeout: ai.api.timeOut ?? 20000,
    maxRetries: ai.api.maxRetries ?? 0
  });

  for (let attempt = 0; attempt < (ai.api.attempts ?? 1); attempt++) {
    try {
      console.log(`[Vision] ${ai.name} attempt ${attempt + 1}...`);

      const res = await client.chat.completions.create({
        model: ai.model.name,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: VISION_MODEL_PROMPT
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${imageBase64}`
                }
              }
            ]
          }
        ],
        max_tokens: ai.model.maxTokens ?? 200
      });

      const result = res.choices[0]?.message?.content?.trim();

      if (result) {
        console.log(`[Vision] ${ai.name} ответил`);
        return result;
      }

      console.log(`[Vision] ${ai.name} вернул пустой ответ`);
      return null;
    } catch (err: any) {
      const status = err?.status;

      console.error(
        `[Vision] ${ai.name} attempt ${attempt + 1} failed:`,
        status,
        err?.message ?? err
      );

      if (!ai.api.codes) continue;

      // Rate Limit --> next model
      if (ai.api.codes.rateLimits && ai.api.codes.rateLimits.includes(status)) {
        console.warn(`[Vision] ${ai.name} rate limit.`);
        return null;
      }

      // Client Error --> no repeting
      if (
        ai.api.codes.clientQueryErrors &&
        ai.api.codes.clientQueryErrors.includes(status)
      ) {
        console.error(`[Vision] ${ai.name} client error!`);
        return null;
      }

      // Server Error --> repeting
      if (
        ai.api.codes.serverQueryErrors &&
        ai.api.codes.serverQueryErrors.includes(status) &&
        attempt === 0
      ) {
        await new Promise((resolve) => setTimeout(resolve, ai.api.timeOut ?? 1000));
        continue;
      }

      return null;
    }
  }

  return null;
}

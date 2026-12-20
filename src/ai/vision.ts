import type { Bot } from "grammy";
import OpenAI from "openai";
import type { Env, AIProvider } from "../types";
import { VISION_RETRY_DELAY_MS } from "../constants/ai";
import { notifyOwner } from "../helpers/notify";
import { getErrorMessage, getErrorStatus } from "../helpers/errors";
import { TO_VISION_MODEL_PROMPT } from "../prompts/vision";
import { createVisionProviders } from "../config/visionProviders";

export async function askAIWithImage(
    env: Env,
    imageBase64: string,
    mimeType: string = "image/jpeg",
    bot?: Bot,
): Promise<string | null> {
    const aiProviders = createVisionProviders(env);

    for (const ai of aiProviders) {
        console.log(`[Vision] Trying ${ai.name}...`);

        const result = await tryVisionAI(ai, imageBase64, mimeType);

        if (result) {
            return result;
        }

        console.log(`[Vision] ${ai.name} failed, switching to next provider`);
    }

    console.error("[Vision] All vision providers unavailable");

    if (bot) {
        try {
            await notifyOwner(
                bot,
                env,
                "vision:all",
                "All vision providers are unavailable",
            );
        } catch (err) {
            console.error(
                "[Vision] Failed to notify owner:",
                getErrorMessage(err),
            );
        }
    }

    return null;
}

async function tryVisionAI(
    ai: AIProvider,
    imageBase64: string,
    mimeType: string = "image/jpeg",
): Promise<string | null> {
    if (!ai.api.key) {
        console.log(`[Vision] ${ai.name} is not configured`);
        return null;
    }

    const client = new OpenAI({
        apiKey: ai.api.key,
        baseURL: ai.api.baseURL,
        timeout: ai.api.timeOut ?? 20000,
        maxRetries: ai.api.maxRetries ?? 0,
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
                                text: TO_VISION_MODEL_PROMPT,
                            },
                            {
                                type: "image_url",
                                image_url: {
                                    url: `data:${mimeType};base64,${imageBase64}`,
                                },
                            },
                        ],
                    },
                ],
                max_tokens: ai.model.maxTokens ?? 200,
            });

            const result = res.choices[0]?.message?.content?.trim();

            if (result) {
                console.log(`[Vision] ${ai.name} responded`);
                return result;
            }

            console.log(`[Vision] ${ai.name} returned empty response`);
            return null;
        } catch (err) {
            const status = getErrorStatus(err);
            const message = getErrorMessage(err);

            console.error(
                `[Vision] ${ai.name} attempt ${attempt + 1} failed:`,
                status ?? "unknown",
                message,
            );

            if (!ai.api.codes || status === undefined) {
                return null;
            }

            // Rate Limit --> next model
            if (ai.api.codes.rateLimits?.includes(status)) {
                console.warn(`[Vision] ${ai.name} rate limit.`);
                return null;
            }

            // Client Error --> no retry
            if (ai.api.codes.clientQueryErrors?.includes(status)) {
                console.error(`[Vision] ${ai.name} client error!`);
                return null;
            }

            // Server Error --> retry once
            if (
                ai.api.codes.serverQueryErrors?.includes(status) &&
                attempt === 0
            ) {
                await new Promise((resolve) =>
                    setTimeout(resolve, VISION_RETRY_DELAY_MS),
                );
                continue;
            }

            return null;
        }
    }

    return null;
}

import type { Bot } from "grammy";
import OpenAI from "openai";
import type { AIProvider, Env } from "../types";
import type { HistoryMessage } from "../helpers/history";
import { notifyOwner, notifyOwnerPrompt } from "../helpers/notify";
import { createChatProviders } from "../config/chatProviders";
import { getErrorMessage, getErrorStatus } from "../helpers/errors";
import { buildChatMessages } from "../prompts/index";

export interface PromptDebugMeta {
    chatId?: number;
    userId?: number;
    username?: string;
}

function getFallbackCodes(provider: AIProvider): number[] {
    const codes = provider.api.codes;
    if (!codes) return [];

    return [
        ...(codes.rateLimits ?? []),
        ...(codes.clientQueryErrors ?? []),
        ...(codes.serverQueryErrors ?? []),
    ];
}

export async function askAI(
    env: Env,
    text: string,
    context?: string,
    userName?: string,
    topic?: string | null,
    word?: string | null,
    history?: HistoryMessage[],
    bot?: Bot,
    prompt?: string,
    debugMeta?: PromptDebugMeta,
    providers: AIProvider[] = createChatProviders(env),
): Promise<string> {
    const activeProviders = providers
        .filter((provider) => Boolean(provider.api.key))
        .map((provider) => ({
            provider,
            client: new OpenAI({
                apiKey: provider.api.key,
                baseURL: provider.api.baseURL,
                ...(provider.api.timeOut !== undefined
                    ? { timeout: provider.api.timeOut }
                    : {}),
                ...(provider.api.maxRetries !== undefined
                    ? { maxRetries: provider.api.maxRetries }
                    : {}),
            }),
        }));

    if (activeProviders.length === 0) {
        throw new Error("No AI providers configured");
    }

    const { messages, debugText } = buildChatMessages({
        text,
        context,
        userName,
        topic,
        word,
        history,
        prompt,
    });

    if (bot) {
        await notifyOwnerPrompt(bot, env, debugText, debugMeta);
    }

    for (const { provider, client } of activeProviders) {
        try {
            const res = await client.chat.completions.create({
                model: provider.model.name,
                messages,
                max_tokens: provider.model.maxTokens,
                temperature: provider.model.temperature,
            });
            return res.choices[0]?.message?.content?.trim() ?? "";
        } catch (err) {
            const status = getErrorStatus(err);
            const fallbackCodes = getFallbackCodes(provider);

            if (typeof status === "number" && fallbackCodes.includes(status)) {
                console.warn(
                    `[AI] ${provider.name} unavailable (${status}), trying next provider`,
                );
                continue;
            }

            if (bot) {
                await notifyOwner(
                    bot,
                    env,
                    `ai:${provider.name}`,
                    getErrorMessage(err),
                );
            }

            throw err;
        }
    }

    if (bot) {
        await notifyOwner(
            bot,
            env,
            "ai:all",
            "All AI providers are unavailable",
        );
    }

    throw new Error("All AI providers are unavailable");
}

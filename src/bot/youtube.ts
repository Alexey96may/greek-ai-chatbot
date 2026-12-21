import type { Bot } from "grammy";
import type { Env } from "../types";
import { getHistory, appendHistory } from "../helpers/history";
import { notifyOwner } from "../helpers/notify";
import { buildYoutubePrompt, buildYouTubeUserPrompt } from "../prompts/youtube";
import { markdownToTelegramHtml, splitMessage } from "../helpers/format";
import { isAddressedToBot } from "../helpers/context";
import { GEMINI_MODEL } from "../constants/ai";
import { YOUTUBE_UNAVAILABLE_MESSAGE } from "../constants/messages";

function extractYouTubeUrl(text: string): string | null {
    const urls = text.match(/https?:\/\/[^\s<>]+/gi) ?? [];

    for (const rawUrl of urls) {
        const cleaned = rawUrl.replace(/[.,!?;)\]}]+$/, "");

        try {
            const url = new URL(cleaned);
            const hostname = url.hostname.toLowerCase();

            let videoId: string | null = null;

            if (hostname === "youtu.be" || hostname === "www.youtu.be") {
                videoId = url.pathname.split("/").filter(Boolean)[0];
            } else if (
                hostname === "youtube.com" ||
                hostname === "www.youtube.com" ||
                hostname === "m.youtube.com"
            ) {
                if (url.pathname === "/watch") {
                    videoId = url.searchParams.get("v");
                } else {
                    const match = url.pathname.match(
                        /^\/(?:shorts|live|embed)\/([a-zA-Z0-9_-]+)/,
                    );

                    videoId = match?.[1] ?? null;
                }
            }

            if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
                return `https://www.youtube.com/watch?v=${videoId}`;
            }
        } catch {
            continue;
        }
    }

    return null;
}

function extractInstruction(
    text: string,
    url: string,
    botUsername: string,
): string {
    return text
        .replace(/https?:\/\/[^\s<>]+/gi, (match) => {
            const cleaned = match.replace(/[.,!?;)\]}]+$/, "");

            return extractYouTubeUrl(cleaned) === url ? "" : match;
        })
        .replaceAll(`@${botUsername}`, "")
        .trim();
}

async function analyzeYouTube(
    env: Env,
    url: string,
    instruction: string,
    history: ReturnType<typeof getHistory>,
): Promise<string> {
    if (!env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY не настроен");
    }

    const promptText = buildYouTubeUserPrompt(instruction, history);

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": env.GEMINI_API_KEY,
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: buildYoutubePrompt() }],
                },
                contents: [
                    {
                        role: "user",
                        parts: [
                            {
                                fileData: {
                                    fileUri: url,
                                    mimeType: "video/mp4",
                                },
                            },
                            {
                                text: promptText,
                            },
                        ],
                    },
                ],
                generationConfig: {
                    temperature: 0.4,
                    maxOutputTokens: 8192,
                },
            }),
        },
    );

    if (!response.ok) {
        const errorText = await response.text();

        console.error(
            "[YouTube] Gemini API error:",
            response.status,
            errorText,
        );

        throw new Error(`Gemini API error ${response.status}: ${errorText}`);
    }

    const data = (await response.json()) as {
        candidates?: Array<{
            content?: {
                parts?: Array<{
                    text?: string;
                }>;
            };
        }>;
    };

    const result = data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .filter(Boolean)
        .join("\n")
        .trim();

    if (!result) {
        throw new Error("Gemini вернул пустой ответ");
    }

    return result;
}

export function setupYouTubeHandler(bot: Bot, env: Env): void {
    bot.on("message:text", async (ctx, next) => {
        const message = ctx.message;

        if (message.from?.is_bot) return;

        const text = message.text;
        const url = extractYouTubeUrl(text);

        // Если YouTube-ссылки нет, передаём сообщение дальше.
        if (!url) {
            await next();
            return;
        }

        const instruction = extractInstruction(
            text,
            url,
            bot.botInfo.username ?? "",
        );

        const chatId = ctx.chat.id;
        const messageId = message.message_id;

        const userName = message.from?.first_name ?? "unknown";

        // Получаем всю текущую историю из history.ts.
        const history = getHistory(chatId);

        console.log(
            `[YouTube] ${userName}: ${url} | instruction: ${
                instruction || "default summary"
            }`,
        );

        try {
            await ctx.api.sendChatAction(chatId, "typing");

            const result = await analyzeYouTube(env, url, instruction, history);

            appendHistory(chatId, "user", text, userName);
            appendHistory(
                chatId,
                "assistant",
                result,
                userName ? `→ ${userName}` : undefined,
            );

            const chunks = splitMessage(result);

            for (const chunk of chunks) {
                await ctx.reply(markdownToTelegramHtml(chunk), {
                    parse_mode: "HTML",
                    reply_parameters: {
                        message_id: messageId,
                    },
                });
            }

            console.log(`[YouTube] Анализ завершён для ${userName}`);
        } catch (err) {
            console.error("[YouTube] Error:", err);

            try {
                await notifyOwner(
                    bot,
                    env,
                    "text-youtube:processing",
                    String(err),
                );
            } catch (notifyError) {
                console.error(
                    "[YouTube] Owner notification failed:",
                    notifyError,
                );
            }

            if (isAddressedToBot(ctx, bot.botInfo.id, bot.botInfo.username)) {
                await ctx.reply(YOUTUBE_UNAVAILABLE_MESSAGE, {
                    reply_parameters: {
                        message_id: messageId,
                    },
                });
            }
        }
    });
}

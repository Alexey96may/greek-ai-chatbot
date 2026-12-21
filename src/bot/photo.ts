import type { Bot } from "grammy";
import type { Env } from "../types";
import { isAllowedContext } from "../helpers/context";
import { notifyOwner } from "../helpers/notify";
import { getHistory, appendHistory } from "../helpers/history";
import { TYPING_RELOAD_INTERVAL_MS } from "../constants/ai";
import { isReadableName } from "../helpers/names";
import { markdownToTelegramHtml } from "../helpers/format";
import { arrayBufferToBase64 } from "../helpers/base64";
import { buildImagePrompt } from "../prompts/image";
import { fromVisionModelPromptBuilder } from "../prompts/vision";
import { askAI } from "../ai/ask";
import { askAIWithImage } from "../ai/vision";
import { loadState } from "../state";
import { calcTypingDelayMs } from "../helpers/delay";

export function setupPhoto(bot: Bot, env: Env) {
    bot.on("message:photo", async (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        if (ctx.message.from?.is_bot) return;

        const chatId = ctx.chat.id;
        const messageId = ctx.message.message_id;
        const caption = ctx.message.caption?.trim() ?? "";

        let typingInterval: ReturnType<typeof setInterval> | undefined;

        console.log(`[${chatId}] PHOTO RECEIVED, caption="${caption}"`);

        try {
            // Display "typing…" and periodically update the status.
            await ctx.api.sendChatAction(chatId, "typing");

            typingInterval = setInterval(() => {
                void ctx.api.sendChatAction(chatId, "typing").catch((err) => {
                    console.error(`[${chatId}] typing action error:`, err);
                });
            }, TYPING_RELOAD_INTERVAL_MS);

            const photos = ctx.message.photo;
            const bestPhoto = photos[photos.length - 1];

            const file = await ctx.api.getFile(bestPhoto.file_id);
            if (!file.file_path) throw new Error("Нет file_path");

            const fileUrl = `https://api.telegram.org/file/bot${env.BOT_TOKEN}/${file.file_path}`;
            const imgRes = await fetch(fileUrl);

            if (!imgRes.ok) {
                throw new Error(`Ошибка загрузки фото: ${imgRes.status}`);
            }

            const arrayBuffer = await imgRes.arrayBuffer();
            const base64 = arrayBufferToBase64(arrayBuffer);

            console.log(`[${chatId}] спрашиваю Z.AI...`);

            const description = await askAIWithImage(
                env,
                base64,
                "image/jpeg",
                bot,
            );

            if (!description) {
                console.log(`[${chatId}] Z.AI не смог описать фото`);
                return;
            }

            console.log(`[${chatId}] Z.AI описал: ${description}`);

            const state = await loadState(env);
            const rawName = ctx.message.from?.first_name;
            const userName = isReadableName(rawName) ? rawName : undefined;

            const userText = fromVisionModelPromptBuilder(description, caption);

            const history = getHistory(chatId);

            const answer = await askAI(
                env,
                userText,
                undefined,
                userName,
                state.currentTopic,
                state.currentWord?.greek,
                history,
                bot,
                buildImagePrompt(),
            );

            if (answer) {
                // The delay depends on the length of the response.
                const delay = calcTypingDelayMs(answer.length);

                await new Promise((resolve) => setTimeout(resolve, delay));

                appendHistory(chatId, "user", userText, userName);
                appendHistory(
                    chatId,
                    "assistant",
                    answer,
                    userName ? `→ ${userName}` : undefined,
                );

                await ctx.reply(markdownToTelegramHtml(answer), {
                    parse_mode: "HTML",
                    reply_parameters: { message_id: messageId },
                });

                console.log(`[${chatId}] ответил на фото`);
            }
        } catch (err) {
            console.error(`[${chatId}] ошибка обработки фото:`, err);
            await notifyOwner(bot, env, "photo:processing", String(err));
        } finally {
            if (typingInterval) {
                clearInterval(typingInterval);
            }
        }
    });
}

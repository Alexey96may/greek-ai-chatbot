import type { Bot, Context } from "grammy";
import type { Env } from "../types";
import { isAllowedContext } from "../helpers/context";
import { getHistory, appendHistory } from "../helpers/history";
import { isReadableName } from "../helpers/names";
import { TYPING_RELOAD_INTERVAL_MS } from "../constants/ai";
import { markdownToTelegramHtml } from "../helpers/format";
import { askAI } from "../ai/ask";
import { buildStickerPrompt, buildStickerTextPrompt } from "../prompts/sticker";
import { calcTypingDelayMs } from "../helpers/delay";
import { loadState } from "../state";

async function handleSticker(ctx: Context, env: Env, bot: Bot) {
    if (!isAllowedContext(ctx, env)) return;
    if (ctx.message?.from?.is_bot) return;

    const sticker = ctx.message?.sticker;
    if (!sticker) return;

    const emoji = sticker.emoji ?? "🙂";
    const chatId = ctx.chat!.id;
    const messageId = ctx.message!.message_id;

    let typingInterval: ReturnType<typeof setInterval> | undefined;

    try {
        const state = await loadState(env);
        const rawName = ctx.message?.from?.first_name;
        const userName = isReadableName(rawName) ? rawName : undefined;

        const stickerText = buildStickerTextPrompt(emoji);

        const history = getHistory(chatId);

        await ctx.api.sendChatAction(chatId, "typing");

        typingInterval = setInterval(() => {
            void ctx.api.sendChatAction(chatId, "typing").catch((err) => {
                console.error(`[${chatId}] typing action error:`, err);
            });
        }, TYPING_RELOAD_INTERVAL_MS);

        const stickerSystemPrompt = buildStickerPrompt();

        const answer = await askAI(
            env,
            stickerText,
            undefined,
            userName,
            state.currentTopic,
            state.currentWord?.greek,
            history,
            bot,
            stickerSystemPrompt,
        );

        if (answer) {
            const delay = calcTypingDelayMs(answer.length);

            await new Promise((resolve) => setTimeout(resolve, delay));

            appendHistory(chatId, "user", stickerText, userName);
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

            console.log(`[${chatId}] ответил на стикер ${emoji}`);
        }
    } catch (err) {
        console.error(`[${chatId}] ошибка при ответе на стикер:`, err);
    } finally {
        if (typingInterval) {
            clearInterval(typingInterval);
        }
    }
}

export function setupStickers(bot: Bot, env: Env) {
    bot.on("message:sticker", (ctx) => handleSticker(ctx, env, bot));

    bot.on("message:video", async (ctx) => {
        if (ctx.message.video && "sticker" in ctx.message) {
            await handleSticker(ctx, env, bot);
        }
    });
}

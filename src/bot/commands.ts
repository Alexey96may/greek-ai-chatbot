import type { Bot, Context } from "grammy";
import type { Env } from "../types";
import { isAllowedContext } from "../helpers/context";
import { loadState, saveState } from "../state";
import {
    USAGE_MESSAGE,
    PRIVATE_GREETING_MESSAGE,
    PUBLIC_GREETING_MESSAGE,
    NO_DAILY_TOPIC_MESSAGE,
    NO_DAILY_WORD_MESSAGE,
    dailyWordMessageBuilder,
    dailyTopicMessageBuilder,
} from "../constants/messages";
import { createEveningPoll } from "../poll";

type SendMessageExtra = Parameters<Context["reply"]>[1];

async function replyCommand(
    ctx: Context,
    text: string,
    extra: SendMessageExtra = {},
) {
    if (!ctx.chat) return;

    if (ctx.chat.type === "private") {
        return ctx.reply(text, extra);
    }

    const ephemeralMessageId = ctx.message?.ephemeral_message_id;

    if (!ephemeralMessageId) {
        console.error(
            "[COMMANDS] No ephemeral_message_id — response not sent.",
        );
        return;
    }

    try {
        const result = await ctx.api.raw.sendMessage({
            chat_id: ctx.chat.id,
            text,
            ...extra,

            ephemeral_message_parameters: {
                receiver_user_id: ctx.from!.id,
            },

            reply_parameters: {
                ephemeral_message_id: ephemeralMessageId,
            },
        });

        return result;
    } catch (error) {
        console.error("[COMMANDS] Telegram rejected the response:", error);
    }
}

export function setupCommands(bot: Bot, env: Env) {
    bot.command("start", (ctx) => {
        if (isAllowedContext(ctx, env)) {
            return replyCommand(ctx, PUBLIC_GREETING_MESSAGE);
        }

        return ctx.reply(PRIVATE_GREETING_MESSAGE);
    });

    bot.command("help", (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        return replyCommand(ctx, USAGE_MESSAGE, { parse_mode: "Markdown" });
    });

    bot.command("word", async (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        const state = await loadState(env);
        if (!state.currentWord) return replyCommand(ctx, NO_DAILY_WORD_MESSAGE);
        const w = state.currentWord;
        await replyCommand(
            ctx,
            dailyWordMessageBuilder(w.greek, w.translation, w.example),
            { parse_mode: "HTML" },
        );
    });

    bot.command("topic", async (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        const state = await loadState(env);
        if (!state.currentTopic)
            return replyCommand(ctx, NO_DAILY_TOPIC_MESSAGE);
        await replyCommand(ctx, dailyTopicMessageBuilder(state.currentTopic), {
            parse_mode: "HTML",
        });
    });

    bot.command("poll", async (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        if (ctx.from?.id !== Number(env.OWNER_ID)) return;

        const arg = ctx.match?.trim().toLowerCase();

        if (arg === "on") {
            const state = await loadState(env);
            state.pollEnabled = true;
            await saveState(env, state);

            return replyCommand(ctx, "✅ Voting is enabled.");
        }

        if (arg === "off") {
            const state = await loadState(env);
            state.pollEnabled = false;
            await saveState(env, state);

            return replyCommand(ctx, "⏸️ Automatic voting is disabled.");
        }

        if (arg === "now") {
            try {
                await createEveningPoll(bot, env, true);
                return replyCommand(
                    ctx,
                    "✅ The poll creation check is complete.",
                );
            } catch (error) {
                console.error("[poll] Manual launch failed:", error);

                return replyCommand(
                    ctx,
                    "❌ Failed to create a poll. Check the bot logs.",
                );
            }
        }

        const state = await loadState(env);

        return replyCommand(
            ctx,
            `📊 Voting: ${state.pollEnabled ? "enabled" : "disabled"}\n\n` +
                `/poll on — turn on\n` +
                `/poll off — turn off\n` +
                `/poll now — create a poll right now`,
        );
    });

    bot.command("prompt", async (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        if (ctx.from?.id !== Number(env.OWNER_ID)) return;

        const arg = ctx.match?.trim().toLowerCase();

        if (arg === "on") {
            const state = await loadState(env);
            state.promptDebugEnabled = true;
            await saveState(env, state);

            return replyCommand(ctx, "✅ Prompt submission is enabled.");
        }

        if (arg === "off") {
            const state = await loadState(env);
            state.promptDebugEnabled = false;
            await saveState(env, state);

            return replyCommand(ctx, "⏸️ Prompt submission is disabled.");
        }

        const state = await loadState(env);

        return replyCommand(
            ctx,
            `🐛 Prompt sending: ${state.promptDebugEnabled ? "enabled" : "disabled"}\n\n` +
                `/prompt on — turn on\n` +
                `/prompt off — turn off`,
        );
    });
}

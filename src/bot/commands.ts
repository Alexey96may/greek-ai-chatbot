import type { Bot, Context } from "grammy";
import type { Env } from "../types";
import { isAllowedContext, isOwnerPrivate } from "../helpers/context";
import { loadState, saveState } from "../state";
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
            "[КОМАНДЫ] Нет ephemeral_message_id — ответ не отправлен",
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
        console.error("[КОМАНДЫ] Telegram отклонил ответ:", error);
    }
}

export function setupCommands(bot: Bot, env: Env) {
    bot.command("start", (ctx) => {
        if (isAllowedContext(ctx, env)) {
            return replyCommand(
                ctx,
                "Γεια σου! 👋\n\n" +
                    "Я — собеседник для практики греческого и русского. Просто общайся в чате.\n" +
                    "Команды:\n/help — помощь\n/word — слово дня\n/topic — тема дня",
            );
        }

        return ctx.reply(
            "Γεια σου! 👋\n\n" +
                "Я работаю только в одной группе — там, где практикуют греческий и русский.\n\n" +
                "Вот ссылка: https://t.me/elenikaglossa\n\n" +
                "Зайди туда — и я с радостью пообщаюсь с тобой! 🇬🇷🇷🇺",
        );
    });

    bot.command("help", (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        return replyCommand(
            ctx,
            "Как я работаю:\n\n" +
                "📝 *Текст*\n" +
                "• Отвечаю на сообщения в этой группе.\n" +
                "• Если вижу ошибку — не исправляю прямо, а отвечаю естественной фразой.\n" +
                "• В диалогах двух людей не вмешиваюсь.\n\n" +
                "🎤 *Голос*\n" +
                "• Отправь голосовое — распознаю речь и отвечу голосом + текстом.\n" +
                "• Голосовые ответы ограничены лимитом (~90 в месяц).\n" +
                "• Когда лимит кончается — отвечаю только текстом.\n\n" +
                "🖼️ *Фото*\n" +
                "• Могу посмотреть фото и описать, что на нём. Но это получается не всегда!\n" +
                "• Если попросишь «опиши фото» — дам развёрнутое описание как на экзамене (5–8 предложений, с деталями и эмоциями).\n\n" +
                "🎬 *YouTube-видео*\n" +
                "• Отправь ссылку на YouTube — проанализирую видео и расскажу, о чём оно.\n" +
                "• Могу сделать краткий пересказ, выделить главные мысли, ответить на вопросы и выписать полезные греческие слова.\n" +
                "• Можно задавать дополнительные вопросы по видео.\n" +
                "• Чем длиннее видео, тем дольше может занять анализ и тем больше бесплатных ресурсов он расходует.\n" +
                "• Очень длинные видео могут не обработаться из-за технических ограничений.\n\n" +
                "📅 *Тема и слово дня*\n" +
                "• Каждый день в 9:00 МСК присылаю тему и слово дня.\n" +
                "• /word — показать слово дня.\n" +
                "• /topic — показать тему дня.\n\n" +
                "📊 *Голосование за тему*\n" +
                "• Каждый вечер в 18:00 МСК присылаю опрос с 4 темами на завтра.\n" +
                "• Голосуйте — утром объявлю победителя.\n" +
                "• Если никто не голосовал — выберу случайную тему.\n\n" +
                "⚠️ *Ограничения*\n" +
                "• Работаю только в этой группе (в общей теме)!\n" +
                "• Не умею генерировать картинки и видео — только анализировать фото и YouTube-видео.\n" +
                "• Могу забыть контекст беседы.\n",
            { parse_mode: "Markdown" },
        );
    });

    bot.command("word", async (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        const state = await loadState(env);
        if (!state.currentWord)
            return replyCommand(ctx, "Слово дня ещё не сгенерировано.");
        const w = state.currentWord;
        await replyCommand(
            ctx,
            `📖 <b>Слово дня:</b> <code>${w.greek}</code>\n\n` +
                `Перевод: <tg-spoiler>${w.translation}</tg-spoiler>\n` +
                `Пример: <tg-spoiler>${w.example}</tg-spoiler>`,
            { parse_mode: "HTML" },
        );
    });

    bot.command("topic", async (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        const state = await loadState(env);
        if (!state.currentTopic)
            return replyCommand(ctx, "Тема дня ещё не сгенерирована.");
        await replyCommand(ctx, `📌 <b>Тема дня:</b> ${state.currentTopic}`, {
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

            return replyCommand(ctx, "✅ Голосование включено.");
        }

        if (arg === "off") {
            const state = await loadState(env);
            state.pollEnabled = false;
            await saveState(env, state);

            return replyCommand(
                ctx,
                "⏸️ Автоматическое голосование выключено.",
            );
        }

        if (arg === "now") {
            try {
                await createEveningPoll(bot, env);
                return replyCommand(
                    ctx,
                    "✅ Проверка создания опроса завершена.",
                );
            } catch (error) {
                console.error("[poll] Ручной запуск не удался:", error);

                return replyCommand(
                    ctx,
                    "❌ Не удалось создать опрос. Проверь логи бота.",
                );
            }
        }

        const state = await loadState(env);

        return replyCommand(
            ctx,
            `📊 Голосование: ${state.pollEnabled ? "включено" : "выключено"}\n\n` +
                `/poll on — включить\n` +
                `/poll off — выключить\n` +
                `/poll now — создать опрос сейчас`,
        );
    });

    bot.command("poll", async (ctx) => {
        if (!isAllowedContext(ctx, env)) return;
        if (ctx.from?.id !== Number(env.OWNER_ID)) return;

        const arg = ctx.match?.trim().toLowerCase();

        if (arg === "on") {
            const state = await loadState(env);
            state.promptDebugEnabled = true;
            await saveState(env, state);

            return replyCommand(ctx, "✅ Отправка промптов включена.");
        }

        if (arg === "off") {
            const state = await loadState(env);
            state.promptDebugEnabled = false;
            await saveState(env, state);

            return replyCommand(ctx, "⏸️ Отправка промптов выключена.");
        }

        const state = await loadState(env);

        return replyCommand(
            ctx,
            `🐛 Отправка промптов: ${state.promptDebugEnabled ? "включена" : "выключена"}\n\n` +
                `/prompt on — включить\n` +
                `/prompt off — выключить`,
        );
    });
}

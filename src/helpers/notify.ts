import type { Bot } from "grammy";
import type { Env } from "../types";
import { loadState } from "../state";

const lastErrorNotify = new Map<string, number>();
const ERROR_NOTIFY_COOLDOWN = 5 * 60 * 1000; // 5 минут

export async function notifyOwner(
    bot: Bot,
    env: Env,
    errorKey: string,
    errorText: string,
): Promise<void> {
    if (!env.OWNER_ID) return;

    const now = Date.now();
    const last = lastErrorNotify.get(errorKey) ?? 0;
    if (now - last < ERROR_NOTIFY_COOLDOWN) return;
    lastErrorNotify.set(errorKey, now);

    try {
        await bot.api.sendMessage(
            Number(env.OWNER_ID),
            `⚠️ *Ошибка бота*\n\n` +
                `Тип: \`${errorKey}\`\n` +
                `Время: ${new Date().toISOString()}\n\n` +
                `\`\`\`\n${errorText.slice(0, 500)}\n\`\`\``,
            { parse_mode: "Markdown" },
        );
    } catch (err) {
        console.error("[notifyOwner] не удалось отправить:", err);
    }
}

export function clearNotifyCache(): void {
    lastErrorNotify.clear();
}

export async function notifyOwnerPrompt(
    bot: Bot,
    env: Env,
    promptText: string,
    meta?: { chatId?: number; userId?: number; username?: string },
): Promise<void> {
    if (!env.OWNER_ID) return;
    if (!promptText.trim()) return;

    const ownerId = Number(env.OWNER_ID);
    if (Number.isNaN(ownerId)) return;

    const state = await loadState(env);
    if (!state.promptDebugEnabled) return;

    const header =
        `🐛 *Prompt debug*\n` +
        (meta?.chatId !== undefined ? `Chat: \`${meta.chatId}\`\n` : "") +
        (meta?.userId !== undefined
            ? `User: \`${meta.userId}\`${meta.username ? ` (@${meta.username.replaceAll("_", "\\_")})` : ""}\n`
            : "") +
        `\n`;

    const suffix = "\n… [truncated]";
    const maxBody = 4096 - header.length - 8 - suffix.length; // 8 символов на ```\n и \n```
    const safeBody = promptText
        .replaceAll("```", "'''")
        .slice(0, Math.max(0, maxBody));
    const truncated = promptText.length > maxBody ? suffix : "";

    try {
        await bot.api.sendMessage(
            ownerId,
            `${header}\`\`\`\n${safeBody}${truncated}\n\`\`\``,
            { parse_mode: "Markdown" },
        );
    } catch (err) {
        console.error("[notifyOwnerPrompt] не удалось отправить:", err);
    }
}

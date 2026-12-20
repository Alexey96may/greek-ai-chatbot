import { InputFile, type Bot } from "grammy";
import type { Env } from "../types";
import { loadState } from "../state";
import { getErrorMessage } from "./errors";

const lastErrorNotify = new Map<string, number>();
const ERROR_NOTIFY_COOLDOWN = 5 * 60 * 1000; // 5 minutes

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
            `⚠️ *Bot error*\n\n` +
                `Type: \`${errorKey}\`\n` +
                `Time: ${new Date().toISOString()}\n\n` +
                `\`\`\`\n${errorText.slice(0, 500)}\n\`\`\``,
            { parse_mode: "Markdown" },
        );
    } catch (err) {
        console.error("[notifyOwner] Failed to send:", getErrorMessage(err));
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

    const captionLines = [
        "🐛 *Prompt debug*",
        meta?.chatId !== undefined ? `Chat: \`${meta.chatId}\`` : null,
        meta?.userId !== undefined
            ? `User: \`${meta.userId}\`${meta.username ? ` (@${meta.username.replaceAll("_", "\\_")})` : ""}`
            : null,
    ].filter((line): line is string => line !== null);

    const caption = captionLines.join("\n").slice(0, 1024);
    const file = new InputFile(
        new TextEncoder().encode(promptText),
        "prompt-debug.md",
    );

    try {
        await bot.api.sendDocument(ownerId, file, {
            caption,
            parse_mode: "Markdown",
        });
    } catch (err) {
        console.error(
            "[notifyOwnerPrompt] Failed to send:",
            getErrorMessage(err),
        );
    }
}

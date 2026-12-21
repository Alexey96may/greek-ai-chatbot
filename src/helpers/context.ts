import type { Context } from "grammy";
import type { Env } from "../types";

export function isAllowedChat(ctx: Context, env: Env): boolean {
    const allowedId = Number(env.ALLOWED_CHAT_ID);
    if (!env.ALLOWED_CHAT_ID || Number.isNaN(allowedId)) {
        return false;
    }
    return ctx.chat?.id === allowedId;
}

export function isOwnerPrivate(ctx: Context, env: Env): boolean {
    return (
        ctx.chat?.type === "private" &&
        Boolean(env.OWNER_ID) &&
        ctx.chat.id === Number(env.OWNER_ID)
    );
}

export function isAllowedContext(ctx: Context, env: Env): boolean {
    return isAllowedChat(ctx, env) || isOwnerPrivate(ctx, env);
}

export function isAddressedToBot(
    ctx: Context,
    botId?: number,
    botUsername?: string,
): boolean {
    if (ctx.chat?.type === "private") {
        return true;
    }

    const message = ctx.message;
    if (!message) {
        return false;
    }

    const isReplyToBot =
        botId !== undefined && message.reply_to_message?.from?.id === botId;

    const normalizedUsername = botUsername
        ?.trim()
        .replace(/^@/, "")
        .toLowerCase();
    const text = message.text ?? "";
    const isMentioned = normalizedUsername
        ? text.toLowerCase().includes(`@${normalizedUsername}`)
        : false;

    return isReplyToBot || isMentioned;
}

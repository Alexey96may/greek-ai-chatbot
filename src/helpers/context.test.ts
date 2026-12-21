import { describe, expect, it } from "vitest";
import type { Context } from "grammy";
import type { Env } from "../types";
import {
    isAddressedToBot,
    isAllowedChat,
    isAllowedContext,
    isOwnerPrivate,
} from "./context";

function ctx(
    chat: { id: number; type: string } | undefined,
    message?: {
        text?: string;
        reply_to_message?: { from?: { id: number } };
    },
): Context {
    return { chat, message } as unknown as Context;
}

function env(overrides: Partial<Env> = {}): Env {
    return {
        ALLOWED_CHAT_ID: "-1001234567890",
        OWNER_ID: "123456789",
        ...overrides,
    } as Env;
}

describe("isAllowedChat", () => {
    it("returns true when chat id matches ALLOWED_CHAT_ID", () => {
        expect(
            isAllowedChat(
                ctx({ id: -1001234567890, type: "supergroup" }),
                env(),
            ),
        ).toBe(true);
    });

    it("returns false when chat id does not match", () => {
        expect(isAllowedChat(ctx({ id: 999, type: "group" }), env())).toBe(
            false,
        );
    });

    it("returns false when ctx.chat is undefined", () => {
        expect(isAllowedChat(ctx(undefined), env())).toBe(false);
    });

    it("returns false when ALLOWED_CHAT_ID is empty", () => {
        // Number("") === 0, no real chat has id 0
        expect(
            isAllowedChat(
                ctx({ id: 0, type: "group" }),
                env({ ALLOWED_CHAT_ID: "" }),
            ),
        ).toBe(false);
    });

    it("returns false when ALLOWED_CHAT_ID is non-numeric", () => {
        // Number("abc") === NaN, NaN !== any id
        expect(
            isAllowedChat(
                ctx({ id: 123, type: "group" }),
                env({ ALLOWED_CHAT_ID: "abc" }),
            ),
        ).toBe(false);
    });
});

describe("isOwnerPrivate", () => {
    it("returns true for owner in private chat", () => {
        expect(
            isOwnerPrivate(ctx({ id: 123456789, type: "private" }), env()),
        ).toBe(true);
    });

    it("returns false for non-owner in private chat", () => {
        expect(isOwnerPrivate(ctx({ id: 999, type: "private" }), env())).toBe(
            false,
        );
    });

    it("returns false for owner in a group", () => {
        expect(
            isOwnerPrivate(ctx({ id: 123456789, type: "group" }), env()),
        ).toBe(false);
    });

    it("returns false when OWNER_ID is empty", () => {
        // Boolean("") === false short-circuits
        expect(
            isOwnerPrivate(
                ctx({ id: 123456789, type: "private" }),
                env({ OWNER_ID: "" }),
            ),
        ).toBe(false);
    });

    it("returns false when ctx.chat is undefined", () => {
        expect(isOwnerPrivate(ctx(undefined), env())).toBe(false);
    });
});

describe("isAllowedContext", () => {
    it("returns true for allowed chat", () => {
        expect(
            isAllowedContext(
                ctx({ id: -1001234567890, type: "supergroup" }),
                env(),
            ),
        ).toBe(true);
    });

    it("returns true for owner in private chat", () => {
        expect(
            isAllowedContext(ctx({ id: 123456789, type: "private" }), env()),
        ).toBe(true);
    });

    it("returns false when neither condition holds", () => {
        expect(isAllowedContext(ctx({ id: 999, type: "private" }), env())).toBe(
            false,
        );
    });

    it("returns false when ctx.chat is undefined", () => {
        expect(isAllowedContext(ctx(undefined), env())).toBe(false);
    });
});

describe("isAddressedToBot", () => {
    it("returns true for private chat", () => {
        expect(
            isAddressedToBot(
                ctx({ id: 1, type: "private" }, { text: "hi" }),
                1,
                "my_bot",
            ),
        ).toBe(true);
    });

    it("returns true when replying to the bot in a group", () => {
        expect(
            isAddressedToBot(
                ctx(
                    { id: 1, type: "group" },
                    {
                        text: "summarize this",
                        reply_to_message: { from: { id: 42 } },
                    },
                ),
                42,
                "my_bot",
            ),
        ).toBe(true);
    });

    it("returns true when mentioning @username case-insensitively", () => {
        expect(
            isAddressedToBot(
                ctx(
                    { id: 1, type: "supergroup" },
                    { text: "hey @My_Bot check this" },
                ),
                42,
                "my_bot",
            ),
        ).toBe(true);
    });

    it("returns false for unrelated group messages", () => {
        expect(
            isAddressedToBot(
                ctx(
                    { id: 1, type: "supergroup" },
                    {
                        text: "https://youtu.be/dQw4w9WgXcQ",
                        reply_to_message: { from: { id: 999 } },
                    },
                ),
                42,
                "my_bot",
            ),
        ).toBe(false);
    });

    it("returns false when message is undefined in a group", () => {
        expect(
            isAddressedToBot(ctx({ id: 1, type: "group" }), 42, "my_bot"),
        ).toBe(false);
    });
});

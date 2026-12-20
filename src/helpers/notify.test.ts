import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InputFile, type Bot } from "grammy";
import type { Env } from "../types";
import type { BotState } from "../state";
import { loadState } from "../state";
import { clearNotifyCache, notifyOwner, notifyOwnerPrompt } from "./notify";

vi.mock("../state", () => ({
    loadState: vi.fn(),
}));

function fakeBot() {
    return {
        api: {
            sendMessage: vi.fn().mockResolvedValue({ message_id: 1 }),
            sendDocument: vi.fn().mockResolvedValue({ message_id: 2 }),
        },
    } as unknown as Bot & {
        api: {
            sendMessage: ReturnType<typeof vi.fn>;
            sendDocument: ReturnType<typeof vi.fn>;
        };
    };
}

function env(overrides: Partial<Env> = {}): Env {
    return {
        OWNER_ID: "123456789",
        ...overrides,
    } as Env;
}

function mockState(overrides: Partial<BotState> = {}): BotState {
    return {
        lastTopicDate: null,
        currentTopic: null,
        currentWord: null,
        wordRevealed: false,
        recentTopics: [],
        recentWords: [],
        pollEnabled: true,
        promptDebugEnabled: true,
        currentPoll: null,
        ...overrides,
    };
}

let errorSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    clearNotifyCache();
    vi.mocked(loadState).mockResolvedValue(
        mockState({ promptDebugEnabled: true }),
    );
    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
    errorSpy.mockRestore();
    vi.useRealTimers();
    clearNotifyCache();
    vi.clearAllMocks();
});

describe("notifyOwner", () => {
    it("does nothing when OWNER_ID is empty", async () => {
        const bot = fakeBot();
        await notifyOwner(bot, env({ OWNER_ID: "" }), "k", "text");
        expect(bot.api.sendMessage).not.toHaveBeenCalled();
    });

    it("sends a message to OWNER_ID", async () => {
        const bot = fakeBot();
        await notifyOwner(bot, env(), "k", "text");
        expect(bot.api.sendMessage).toHaveBeenCalledOnce();
        expect(bot.api.sendMessage).toHaveBeenCalledWith(
            123456789,
            expect.stringContaining("Bot error"),
            expect.objectContaining({ parse_mode: "Markdown" }),
        );
    });

    it("includes errorKey and errorText in the message", async () => {
        const bot = fakeBot();
        await notifyOwner(bot, env(), "my-key", "boom");
        const [, text] = bot.api.sendMessage.mock.calls[0];
        expect(text).toContain("my-key");
        expect(text).toContain("boom");
    });

    it("truncates errorText to 500 chars", async () => {
        const bot = fakeBot();
        const long = "x".repeat(2000);
        await notifyOwner(bot, env(), "k", long);
        const [, text] = bot.api.sendMessage.mock.calls[0];
        expect(text).toContain("x".repeat(500));
        expect(text).not.toContain("x".repeat(501));
    });

    it("suppresses duplicate errorKey within cooldown", async () => {
        const bot = fakeBot();
        await notifyOwner(bot, env(), "k", "first");
        await notifyOwner(bot, env(), "k", "second");
        expect(bot.api.sendMessage).toHaveBeenCalledOnce();
    });

    it("allows same errorKey after cooldown", async () => {
        const bot = fakeBot();
        await notifyOwner(bot, env(), "k", "first");
        vi.advanceTimersByTime(5 * 60 * 1000 + 1);
        await notifyOwner(bot, env(), "k", "second");
        expect(bot.api.sendMessage).toHaveBeenCalledTimes(2);
    });

    it("does not suppress different errorKeys", async () => {
        const bot = fakeBot();
        await notifyOwner(bot, env(), "k1", "a");
        await notifyOwner(bot, env(), "k2", "b");
        expect(bot.api.sendMessage).toHaveBeenCalledTimes(2);
    });

    it("swallows sendMessage errors", async () => {
        const bot = fakeBot();
        bot.api.sendMessage.mockRejectedValueOnce(new Error("network"));
        await expect(
            notifyOwner(bot, env(), "k", "text"),
        ).resolves.toBeUndefined();
    });

    it("still sets cooldown when sendMessage throws", async () => {
        // Pins current behavior: cooldown is set BEFORE sendMessage,
        // so a failed send still suppresses the next attempt for 5 min.
        const bot = fakeBot();
        bot.api.sendMessage.mockRejectedValueOnce(new Error("network"));
        await notifyOwner(bot, env(), "k", "first");
        await notifyOwner(bot, env(), "k", "second");
        // Second call suppressed by cooldown, not sent
        expect(bot.api.sendMessage).toHaveBeenCalledOnce();
    });
});

describe("notifyOwnerPrompt", () => {
    it("does nothing when OWNER_ID is empty or invalid", async () => {
        const bot = fakeBot();
        await notifyOwnerPrompt(bot, env({ OWNER_ID: "" }), "hello");
        await notifyOwnerPrompt(
            bot,
            env({ OWNER_ID: "not-a-number" }),
            "hello",
        );
        expect(bot.api.sendDocument).not.toHaveBeenCalled();
        expect(loadState).not.toHaveBeenCalled();
    });

    it("does nothing when promptText is empty or whitespace", async () => {
        const bot = fakeBot();
        await notifyOwnerPrompt(bot, env(), "   \n\t  ");
        expect(bot.api.sendDocument).not.toHaveBeenCalled();
    });

    it("does nothing when promptDebugEnabled is false", async () => {
        vi.mocked(loadState).mockResolvedValue(
            mockState({ promptDebugEnabled: false }),
        );
        const bot = fakeBot();
        await notifyOwnerPrompt(bot, env(), "prompt body");
        expect(bot.api.sendDocument).not.toHaveBeenCalled();
    });

    it("sends prompt file and metadata caption to OWNER_ID when enabled", async () => {
        const bot = fakeBot();
        await notifyOwnerPrompt(bot, env(), "System: be helpful", {
            chatId: -100999,
            userId: 42,
            username: "alex_dev",
        });

        expect(bot.api.sendDocument).toHaveBeenCalledOnce();
        const [targetId, file, extra] = bot.api.sendDocument.mock.calls[0];
        expect(targetId).toBe(123456789);
        expect(file).toBeInstanceOf(InputFile);
        expect(file.filename).toBe("prompt-debug.md");
        expect(extra).toEqual(
            expect.objectContaining({
                parse_mode: "Markdown",
                caption: expect.stringContaining("Prompt debug"),
            }),
        );
        expect(extra.caption).toContain("-100999");
        expect(extra.caption).toContain("42");
        expect(extra.caption).toContain("@alex\\_dev");
    });

    it("does not truncate long prompts and preserves triple backticks inside file", async () => {
        const bot = fakeBot();
        const longPrompt = "before ```code``` " + "a".repeat(6000);
        await notifyOwnerPrompt(bot, env(), longPrompt);

        expect(bot.api.sendDocument).toHaveBeenCalledOnce();
        const [, file] = bot.api.sendDocument.mock.calls[0];
        expect(file).toBeInstanceOf(InputFile);
        expect((file as InputFile).filename).toBe("prompt-debug.md");

        const raw = await (file as InputFile).toRaw();
        if (raw instanceof Uint8Array) {
            const decoded = new TextDecoder().decode(raw);
            expect(decoded).toBe(longPrompt);
            expect(decoded).toContain("```code```");
            expect(decoded).not.toContain("… [truncated]");
        }
    });

    it("does not apply cooldown between consecutive prompt files", async () => {
        const bot = fakeBot();
        await notifyOwnerPrompt(bot, env(), "first prompt");
        await notifyOwnerPrompt(bot, env(), "second prompt");
        expect(bot.api.sendDocument).toHaveBeenCalledTimes(2);
    });

    it("swallows sendDocument errors", async () => {
        const bot = fakeBot();
        bot.api.sendDocument.mockRejectedValueOnce(new Error("telegram error"));
        await expect(
            notifyOwnerPrompt(bot, env(), "prompt text"),
        ).resolves.toBeUndefined();
    });
});

import { describe, it, expect } from "vitest";
import { calcTypingDelayMs } from "../helpers/delay";
import {
    TYPING_DELAY_MAX_MS,
    TYPING_DELAY_MIN_MS,
    TYPING_DELAY_PER_CHAR_MS,
} from "../constants/ai";

describe("calcTypingDelayMs", () => {
    it("clamps short and empty texts to TYPING_DELAY_MIN_MS", () => {
        expect(calcTypingDelayMs(0)).toBe(TYPING_DELAY_MIN_MS);
        expect(calcTypingDelayMs(10)).toBe(TYPING_DELAY_MIN_MS);
        expect(calcTypingDelayMs(-5)).toBe(TYPING_DELAY_MIN_MS);
    });

    it("scales linearly inside min/max bounds", () => {
        expect(calcTypingDelayMs(50)).toBe(50 * TYPING_DELAY_PER_CHAR_MS);
        expect(calcTypingDelayMs(100)).toBe(100 * TYPING_DELAY_PER_CHAR_MS);
    });

    it("clamps long texts to TYPING_DELAY_MAX_MS", () => {
        expect(calcTypingDelayMs(500)).toBe(TYPING_DELAY_MAX_MS);
        expect(calcTypingDelayMs(10_000)).toBe(TYPING_DELAY_MAX_MS);
    });

    it("hits exact boundary lengths", () => {
        const minBoundary = TYPING_DELAY_MIN_MS / TYPING_DELAY_PER_CHAR_MS;
        const maxBoundary = TYPING_DELAY_MAX_MS / TYPING_DELAY_PER_CHAR_MS;

        expect(calcTypingDelayMs(minBoundary)).toBe(TYPING_DELAY_MIN_MS);
        expect(calcTypingDelayMs(maxBoundary)).toBe(TYPING_DELAY_MAX_MS);
    });
});

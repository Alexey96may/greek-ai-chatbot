import {
    TYPING_DELAY_MAX_MS,
    TYPING_DELAY_MIN_MS,
    TYPING_DELAY_PER_CHAR_MS,
} from "../constants/ai";

export function calcTypingDelayMs(textLength: number): number {
    return Math.min(
        TYPING_DELAY_MAX_MS,
        Math.max(TYPING_DELAY_MIN_MS, textLength * TYPING_DELAY_PER_CHAR_MS),
    );
}

import { STICKER_PERFOMANCE_PROMPT } from "./parts/performances";
import { STICKER_CONTEXT_PROMPT } from "./parts/contexts";
import { STICKER_TASK_PROMPT } from "./parts/tasks";
import { STICKER_RULES_PROMPT } from "./parts/rules";
import { STICKER_LANG_DETECT_PROMPT } from "./parts/language-detecting";
import { STICKER_HISTORY_PROMPT } from "./parts/history";
import { STICKER_RESPONSE_PROMPT } from "./parts/responses";

export function buildStickerPrompt(): string {
    return (
        STICKER_PERFOMANCE_PROMPT +
        STICKER_CONTEXT_PROMPT +
        STICKER_TASK_PROMPT +
        STICKER_RULES_PROMPT +
        STICKER_LANG_DETECT_PROMPT +
        STICKER_HISTORY_PROMPT +
        STICKER_RESPONSE_PROMPT
    );
}

export function buildStickerTextPrompt(emoji: string): string {
    return `[Пользователь отправил стикер с эмодзи: ${emoji}]`;
}

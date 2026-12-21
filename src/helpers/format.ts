import {
    TELEGRAM_MESSAGE_MAX_LENGTH,
    TELEGRAM_CAPTION_MAX_LENGTH,
} from "../constants/telegram";

export function markdownToTelegramHtml(text: string): string {
    return (
        text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            // **текст** → <b>текст</b>
            .replace(/\*\*(.+?)\*\*/gs, "<b>$1</b>")
            // *текст* → <i>текст</i>
            .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<i>$1</i>")
            // `текст` → <code>текст</code>
            .replace(/`([^`\n]+)`/g, "<code>$1</code>")
    );
}

const TELEGRAM_TAG_MARGIN = 100;
const MIN_SPLIT_LENGTH = 1;

export function splitMessage(
    text: string,
    maxLength: number = TELEGRAM_MESSAGE_MAX_LENGTH,
): string[] {
    if (!text) return [];

    const safeMaxLength = Math.max(
        MIN_SPLIT_LENGTH,
        maxLength > TELEGRAM_TAG_MARGIN
            ? maxLength - TELEGRAM_TAG_MARGIN
            : maxLength,
    );

    const chunks: string[] = [];
    let remaining = text;

    while (remaining.length > safeMaxLength) {
        let splitAt = remaining.lastIndexOf("\n", safeMaxLength);

        if (splitAt < safeMaxLength * 0.5) {
            splitAt = remaining.lastIndexOf(" ", safeMaxLength);
        }

        if (splitAt < safeMaxLength * 0.5) {
            splitAt = safeMaxLength;
        }

        const chunk = remaining.slice(0, splitAt).trim();
        if (chunk) {
            chunks.push(chunk);
        }
        remaining = remaining.slice(splitAt).trim();
    }

    if (remaining) {
        chunks.push(remaining);
    }

    return chunks;
}

const CAPTION_ELLIPSIS = "...";
const CAPTION_TAG_MARGIN = 100;

export function formatVoiceCaption(
    text: string,
    maxLength: number = TELEGRAM_CAPTION_MAX_LENGTH,
): string {
    const safeLimit = Math.max(1, maxLength - CAPTION_TAG_MARGIN);
    if (text.length <= safeLimit) {
        return markdownToTelegramHtml(text);
    }

    const sliceLength = Math.max(1, safeLimit - CAPTION_ELLIPSIS.length);
    const trimmed = text.slice(0, sliceLength).trimEnd();
    return markdownToTelegramHtml(`${trimmed}${CAPTION_ELLIPSIS}`);
}

const TRAILING_URL_PUNCTUATION_RE = /[.,!?;)\]}]+$/;

export function stripTrailingUrlPunctuation(rawUrl: string): string {
    return rawUrl.replace(TRAILING_URL_PUNCTUATION_RE, "");
}

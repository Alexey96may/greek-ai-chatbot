import { describe, expect, it } from "vitest";
import {
    markdownToTelegramHtml,
    stripTrailingUrlPunctuation,
    splitMessage,
    formatVoiceCaption,
} from "./format";
import {
    TELEGRAM_MESSAGE_MAX_LENGTH,
    TELEGRAM_CAPTION_MAX_LENGTH,
} from "../constants/telegram";

describe("markdownToTelegramHtml", () => {
    describe("HTML escaping", () => {
        it("escapes & < >", () => {
            expect(markdownToTelegramHtml("a & b < c > d")).toBe(
                "a &amp; b &lt; c &gt; d",
            );
        });

        it("escapes HTML before applying markdown", () => {
            // <script> must not survive as a tag
            expect(markdownToTelegramHtml("<script>alert(1)</script>")).toBe(
                "&lt;script&gt;alert(1)&lt;/script&gt;",
            );
        });

        it("escapes & inside bold", () => {
            expect(markdownToTelegramHtml("**a & b**")).toBe(
                "<b>a &amp; b</b>",
            );
        });
    });

    describe("bold", () => {
        it("converts **text** to <b>", () => {
            expect(markdownToTelegramHtml("**hello**")).toBe("<b>hello</b>");
        });

        it("converts multiple bold segments", () => {
            expect(markdownToTelegramHtml("**a** and **b**")).toBe(
                "<b>a</b> and <b>b</b>",
            );
        });

        it("converts *text* to italic when single asterisk is used", () => {
            expect(markdownToTelegramHtml("*italic*")).toBe("<i>italic</i>");
        });
    });

    describe("italic", () => {
        it("converts *text* to <i>", () => {
            expect(markdownToTelegramHtml("*hello*")).toBe("<i>hello</i>");
        });

        it("does not match across newlines", () => {
            // [^*\n]+ excludes newlines
            expect(markdownToTelegramHtml("*a\nb*")).toBe("*a\nb*");
        });

        it("does not match empty", () => {
            expect(markdownToTelegramHtml("**")).toBe("**");
        });
    });

    describe("inline code", () => {
        it("converts `text` to <code>", () => {
            expect(markdownToTelegramHtml("`code`")).toBe("<code>code</code>");
        });

        it("does not match across newlines", () => {
            expect(markdownToTelegramHtml("`a\nb`")).toBe("`a\nb`");
        });

        it("does not match empty", () => {
            expect(markdownToTelegramHtml("``")).toBe("``");
        });
    });

    describe("mixed", () => {
        it("handles bold + italic + code together", () => {
            expect(markdownToTelegramHtml("**b** *i* `c`")).toBe(
                "<b>b</b> <i>i</i> <code>c</code>",
            );
        });

        it("escapes HTML inside code", () => {
            expect(markdownToTelegramHtml("`<b>`")).toBe(
                "<code>&lt;b&gt;</code>",
            );
        });
    });

    describe("edge cases (pins current regex behavior)", () => {
        it("plain text is returned unchanged", () => {
            expect(markdownToTelegramHtml("hello world")).toBe("hello world");
        });

        it("empty string", () => {
            expect(markdownToTelegramHtml("")).toBe("");
        });

        it("unclosed bold is left as-is", () => {
            expect(markdownToTelegramHtml("**unclosed")).toBe("**unclosed");
        });

        it("unclosed italic is left as-is", () => {
            expect(markdownToTelegramHtml("*unclosed")).toBe("*unclosed");
        });

        it("unclosed code is left as-is", () => {
            expect(markdownToTelegramHtml("`unclosed")).toBe("`unclosed");
        });

        it("***triple*** is not handled specially", () => {
            const result = markdownToTelegramHtml("***x***");
            expect(result).toContain("x");
            expect(result).not.toContain("<script>");
        });
    });
});

describe("splitMessage", () => {
    it("returns empty array for empty text", () => {
        expect(splitMessage("", 200)).toEqual([]);
    });

    it("returns single chunk when text fits within safeMaxLength", () => {
        const text = "Hello, world!";
        expect(splitMessage(text, 200)).toEqual([text]);
    });

    it("splits by newline when possible within safeMaxLength", () => {
        const part1 = "a".repeat(120);
        const part2 = "b".repeat(120);
        const text = `${part1}\n${part2}`;

        expect(splitMessage(text, 250)).toEqual([part1, part2]);
    });

    it("falls back to space when no newline is in the second half", () => {
        const part1 = "a".repeat(120);
        const part2 = "b".repeat(120);
        const text = `${part1} ${part2}`;

        expect(splitMessage(text, 250)).toEqual([part1, part2]);
    });

    it("hard-splits when there are no newlines or spaces", () => {
        const text = "x".repeat(350);
        const chunks = splitMessage(text, 200); // safeMaxLength = 100

        expect(chunks).toEqual([
            "x".repeat(100),
            "x".repeat(100),
            "x".repeat(100),
            "x".repeat(50),
        ]);
    });

    it("skips empty chunks from consecutive delimiters", () => {
        const text = `${"a".repeat(95)}\n\n\n${"b".repeat(95)}`;
        const chunks = splitMessage(text, 200); // safeMaxLength = 100

        expect(chunks).toEqual(["a".repeat(95), "b".repeat(95)]);
    });

    it("uses maxLength directly when maxLength is smaller than tag margin", () => {
        expect(splitMessage("abcdef", 3)).toEqual(["abc", "def"]);
    });

    it("respects default TELEGRAM_MESSAGE_MAX_LENGTH with tag margin", () => {
        const text = "x".repeat(TELEGRAM_MESSAGE_MAX_LENGTH);
        const chunks = splitMessage(text);

        expect(chunks.length).toBe(2);
        expect(chunks[0].length).toBe(TELEGRAM_MESSAGE_MAX_LENGTH - 100);
    });
});

describe("stripTrailingUrlPunctuation", () => {
    it("returns url unchanged when there is no trailing punctuation", () => {
        const url = "https://youtu.be/dQw4w9WgXcQ";
        expect(stripTrailingUrlPunctuation(url)).toBe(url);
    });

    it("strips common trailing punctuation marks", () => {
        expect(stripTrailingUrlPunctuation("https://youtu.be/abc.")).toBe(
            "https://youtu.be/abc",
        );
        expect(stripTrailingUrlPunctuation("https://youtu.be/abc,")).toBe(
            "https://youtu.be/abc",
        );
        expect(stripTrailingUrlPunctuation("https://youtu.be/abc!")).toBe(
            "https://youtu.be/abc",
        );
        expect(stripTrailingUrlPunctuation("https://youtu.be/abc?")).toBe(
            "https://youtu.be/abc",
        );
        expect(stripTrailingUrlPunctuation("https://youtu.be/abc;")).toBe(
            "https://youtu.be/abc",
        );
    });

    it("strips trailing closing brackets and braces", () => {
        expect(stripTrailingUrlPunctuation("https://youtu.be/abc)")).toBe(
            "https://youtu.be/abc",
        );
        expect(stripTrailingUrlPunctuation("https://youtu.be/abc]")).toBe(
            "https://youtu.be/abc",
        );
        expect(stripTrailingUrlPunctuation("https://youtu.be/abc}")).toBe(
            "https://youtu.be/abc",
        );
    });

    it("strips multiple consecutive trailing punctuation marks", () => {
        expect(stripTrailingUrlPunctuation("https://youtu.be/abc).?!")).toBe(
            "https://youtu.be/abc",
        );
    });

    it("preserves query params, fragments, and internal punctuation", () => {
        const url = "https://www.youtube.com/watch?v=abc&t=42s#t=42";
        expect(stripTrailingUrlPunctuation(`${url},`)).toBe(url);
    });

    it("handles empty string", () => {
        expect(stripTrailingUrlPunctuation("")).toBe("");
    });
});

describe("formatVoiceCaption", () => {
    it("returns formatted text as is when within safe limit", () => {
        const text = "Short voice reply.";
        expect(formatVoiceCaption(text, 500)).toBe(text);
    });

    it("formats markdown inside caption", () => {
        expect(formatVoiceCaption("**hi**", 500)).toBe("<b>hi</b>");
    });

    it("truncates text and appends ellipsis when exceeding safe limit", () => {
        const text = "a".repeat(300);
        const result = formatVoiceCaption(text, 250); // safeLimit = 150, slice = 147

        expect(result).toBe(`${"a".repeat(147)}...`);
        expect(result.length).toBe(150);
    });

    it("trims trailing whitespace before ellipsis", () => {
        const text = `${"a".repeat(135)}            ${"b".repeat(100)}`;
        const result = formatVoiceCaption(text, 250); // safeLimit = 150, slice = 147

        expect(result).toBe(`${"a".repeat(135)}...`);
    });

    it("handles small maxLength without negative slice", () => {
        const text = "abcdef";
        const result = formatVoiceCaption(text, 2); // safeLimit = 1, slice = 1

        expect(result).toBe("a...");
    });

    it("applies default TELEGRAM_CAPTION_MAX_LENGTH with tag margin", () => {
        const text = "x".repeat(TELEGRAM_CAPTION_MAX_LENGTH + 500);
        const result = formatVoiceCaption(text);

        expect(result.endsWith("...")).toBe(true);
        expect(result.length).toBe(TELEGRAM_CAPTION_MAX_LENGTH - 100);
    });
});

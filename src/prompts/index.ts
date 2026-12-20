import type { Role } from "../types";
import type { HistoryMessage } from "../helpers/history";
import { buildMainPrompt } from "./main";

export interface BuildChatMessagesInput {
    text: string;
    context?: string;
    userName?: string;
    topic?: string | null;
    word?: string | null;
    history?: HistoryMessage[];
    prompt?: string;
}

export interface BuiltChatMessages {
    systemPrompt: string;
    userMessageContent: string;
    messages: Array<{ role: Role; content: string }>;
    debugText: string;
}

export function buildChatMessages(
    input: BuildChatMessagesInput,
): BuiltChatMessages {
    const originalSystemPrompt = getOriginalSystemPrompt(input.prompt);
    const systemPrompt = `${originalSystemPrompt}${getAuthorPrompt(input.userName)}`;

    const userMessageContent = [
        getDailyTopicPrompt(input.topic),
        getDailyWordPrompt(input.word),
        getPreviousMessagePrompt(input.context),
        getCurrentMessagePrompt(input.text),
    ]
        .filter(Boolean)
        .join("\n");

    const messages = buildMessagesList(
        systemPrompt,
        input.history,
        userMessageContent,
    );

    const historyPrompt = getHistoryMessagePrompt(input.history);
    const debugText = getDebugText(
        systemPrompt,
        historyPrompt,
        userMessageContent,
    );

    return {
        systemPrompt,
        userMessageContent,
        messages,
        debugText,
    };
}

function getOriginalSystemPrompt(prompt?: string): string {
    return prompt ?? buildMainPrompt();
}

function getAuthorPrompt(userName?: string): string {
    if (!userName) return "";
    return `\n\n[В данный момент пишет: ${userName}. Отвечай именно этому пользователю, опираясь на приведенную ниже историю переписки. В истории могут фигурировать и другие участники — не перепутайте их с текущим пользователем.]`;
}

function getDailyTopicPrompt(topic?: string | null): string {
    return topic ? `[Тема дня: ${topic}]` : "";
}

function getDailyWordPrompt(word?: string | null): string {
    return word ? `[Слово дня: ${word}]` : "";
}

function getPreviousMessagePrompt(context?: string): string {
    return context ? `[Предыдущее сообщение]: "${context}"` : "";
}

function getCurrentMessagePrompt(text: string): string {
    return `[Сообщение]: ${text}`;
}

function formatHistoryLines(history?: HistoryMessage[]): string[] {
    if (!history || history.length === 0) return [];
    return history.map(
        (m) => `${m.role}${m.name ? ` (${m.name})` : ""}: ${m.text}`,
    );
}

function getHistoryMessagePrompt(history?: HistoryMessage[]): string {
    const lines = formatHistoryLines(history);
    return lines.length > 0 ? `[ИСТОРИЯ]\n${lines.join("\n")}` : "";
}

function getDebugText(
    systemPrompt: string,
    historyPrompt: string,
    userMessageContent: string,
): string {
    return [
        `[SYSTEM]\n${systemPrompt}`,
        historyPrompt || null,
        `[USER]\n${userMessageContent}`,
    ]
        .filter(Boolean)
        .join("\n\n");
}

function buildMessagesList(
    systemPrompt: string,
    history: HistoryMessage[] | undefined,
    userMessageContent: string,
): Array<{ role: Role; content: string }> {
    const messages: Array<{ role: Role; content: string }> = [
        { role: "system", content: systemPrompt },
    ];

    if (history && history.length > 0) {
        for (const msg of history) {
            messages.push({
                role: msg.role,
                content: msg.name ? `${msg.name}: ${msg.text}` : msg.text,
            });
        }
    }

    messages.push({ role: "user", content: userMessageContent });
    return messages;
}

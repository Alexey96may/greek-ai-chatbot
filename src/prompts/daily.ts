import { DAILY_PERFOMANCE_PROMPT } from "./parts/performances";
import { getDailyPretextPrompt } from "./parts/pretexts";
import { DAILY_TASK_PROMPT } from "./parts/tasks";
import { DAILY_RESPONSE_PROMPT } from "./parts/responses";

export function buildDailyPrompt(
    recentTopics: string[],
    recentDailyWords: string[],
): string {
    return (
        DAILY_PERFOMANCE_PROMPT +
        DAILY_TASK_PROMPT +
        getDailyPretextPrompt(recentTopics, recentDailyWords) +
        DAILY_RESPONSE_PROMPT
    );
}

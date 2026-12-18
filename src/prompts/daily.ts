import { DAILY_PERFOMANCE_PROMPT } from "./parts/performance";
import { getDailyPretextPrompt } from "./parts/pretext";
import { DAILY_TASK_PROMPT } from "./parts/tasks";
import { DAILY_RESPONSE_PROMPT } from "./parts/response";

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

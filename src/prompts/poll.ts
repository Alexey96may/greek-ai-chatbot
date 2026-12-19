import { getPollPretextPrompt } from "./parts/pretexts";
import { getPollTaskPrompt } from "./parts/tasks";
import { getPollRulesPrompt } from "./parts/rules";
import { getPollResponsePrompt } from "./parts/responses";

export function buildPollPrompt(
    count: number,
    recentTopics: string[],
    focusCategory: string,
): string {
    return (
        getPollTaskPrompt(count) +
        getPollRulesPrompt(focusCategory) +
        getPollPretextPrompt(recentTopics) +
        getPollResponsePrompt(count)
    );
}

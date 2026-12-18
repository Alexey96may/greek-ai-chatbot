import { getPollPretextPrompt } from "./parts/pretext";
import { getPollTaskPrompt } from "./parts/tasks";
import { getPollResponsePrompt } from "./parts/response";

export function buildPollPrompt(
    count: number,
    recentTopics: string[],
    focusCategory: string,
): string {
    const recentListPrompt = getPollPretextPrompt(recentTopics);

    return (
        getPollTaskPrompt(count, focusCategory, recentListPrompt) +
        getPollResponsePrompt(count)
    );
}

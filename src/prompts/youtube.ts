import { VIDEO_PERFOMANCE_PROMPT } from "./parts/performances";
import { YOUTUBE_CONTEXT_PROMPT } from "./parts/contexts";
import { VIDEO_TASK_PROMPT } from "./parts/tasks";
import { VIDEO_RULES_PROMPT } from "./parts/rules";
import { VIDEO_MODES_PROMPT } from "./parts/modes";
import { VIDEO_LANG_DETECT_PROMPT } from "./parts/language-detecting";
import { VIDEO_PRETEXT_PROMPT } from "./parts/pretexts";
import { VIDEO_HISTORY_PROMPT } from "./parts/history";
import { VIDEO_STYLE_PROMPT } from "./parts/styles";
import { VIDEO_RESPONSE_PROMPT } from "./parts/responses";

export function buildYoutubePrompt(): string {
    return (
        VIDEO_PERFOMANCE_PROMPT +
        YOUTUBE_CONTEXT_PROMPT +
        VIDEO_TASK_PROMPT +
        VIDEO_RULES_PROMPT +
        VIDEO_MODES_PROMPT +
        VIDEO_LANG_DETECT_PROMPT +
        VIDEO_PRETEXT_PROMPT +
        VIDEO_HISTORY_PROMPT +
        VIDEO_STYLE_PROMPT +
        VIDEO_RESPONSE_PROMPT
    );
}

import { VIDEO_PERFOMANCE_PROMPT } from "./parts/performance";
import { YOUTUBE_CONTEXT_PROMPT } from "./parts/context";
import { VIDEO_TASK_PROMPT } from "./parts/tasks";
import { VIDEO_MODES_PROMPT } from "./parts/mode";
import { VIDEO_LANG_DETECT_PROMPT } from "./parts/language-detecting";
import { VIDEO_PRETEXT_PROMPT } from "./parts/pretext";
import { VIDEO_HISTORY_PROMPT } from "./parts/history";
import { VIDEO_STYLE_PROMPT } from "./parts/styles";
import { VIDEO_RESPONSE_PROMPT } from "./parts/response";

export function buildYoutubePrompt(): string {
    return (
        VIDEO_PERFOMANCE_PROMPT +
        YOUTUBE_CONTEXT_PROMPT +
        VIDEO_TASK_PROMPT +
        VIDEO_MODES_PROMPT +
        VIDEO_LANG_DETECT_PROMPT +
        VIDEO_PRETEXT_PROMPT +
        VIDEO_HISTORY_PROMPT +
        VIDEO_STYLE_PROMPT +
        VIDEO_RESPONSE_PROMPT
    );
}

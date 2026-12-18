import { IMAGE_PERFOMANCE_PROMPT } from "./parts/performance";
import { IMAGE_TASK_PROMPT } from "./parts/tasks";
import { IMAGE_LANG_DETECT_PROMPT } from "./parts/language-detecting";
import { IMAGE_RULES_PROMPT } from "./parts/rule";
import { IMAGE_PRETEXT_PROMPT } from "./parts/pretext";
import { IMAGE_STYLE_PROMPT } from "./parts/styles";
import { IMAGE_HISTORY_PROMPT } from "./parts/history";
import { IMAGE_RESPONSE_PROMPT } from "./parts/response";

export function buildImagePrompt(): string {
    return (
        IMAGE_PERFOMANCE_PROMPT +
        IMAGE_TASK_PROMPT +
        IMAGE_LANG_DETECT_PROMPT +
        IMAGE_RULES_PROMPT +
        IMAGE_PRETEXT_PROMPT +
        IMAGE_STYLE_PROMPT +
        IMAGE_HISTORY_PROMPT +
        IMAGE_RESPONSE_PROMPT
    );
}

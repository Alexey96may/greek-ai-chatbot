import { MAIN_PERFOMANCE_PROMPT } from "./parts/performances";
import { MAIN_CONTEXT_PROMPT } from "./parts/contexts";
import { MAIN_CAPABILITY_MESSAGE } from "./parts/capabilities";
import { MAIN_TASK_PROMPT } from "./parts/tasks";
import { MAIN_LANG_DETECT_PROMPT } from "./parts/language-detecting";
import { MAIN_RULES_PROMPT } from "./parts/rules";
import { MAIN_HISTORY_PROMPT } from "./parts/history";
import { MAIN_RESPONSE_PROMPT } from "./parts/responses";

export function buildMainPrompt(): string {
    return (
        MAIN_PERFOMANCE_PROMPT +
        MAIN_CONTEXT_PROMPT +
        MAIN_CAPABILITY_MESSAGE +
        MAIN_TASK_PROMPT +
        MAIN_LANG_DETECT_PROMPT +
        MAIN_RULES_PROMPT +
        MAIN_HISTORY_PROMPT +
        MAIN_RESPONSE_PROMPT
    );
}

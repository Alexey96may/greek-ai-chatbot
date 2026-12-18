import { BASIC_PERFOMANCE_PROMPT } from "./parts/performance";
import { BASIC_CONTEXT_PROMPT } from "./parts/context";
import { BASIC_TASK_PROMPT } from "./parts/tasks";
import { BASIC_RULES_PROMPT } from "./parts/rule";
import { BASIC_RESPONSE_PROMPT } from "./parts/response";
import { BASIC_HISTORY_PROMPT } from "./parts/history";

export function buildBasicPrompt(): string {
    return (
        BASIC_PERFOMANCE_PROMPT +
        BASIC_CONTEXT_PROMPT +
        BASIC_TASK_PROMPT +
        BASIC_RULES_PROMPT +
        BASIC_HISTORY_PROMPT +
        BASIC_RESPONSE_PROMPT
    );
}

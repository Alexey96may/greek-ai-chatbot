import { DAILY_WORD_PERFOMANCE_PROMPT } from "./parts/performance";
import { DAILY_WORD_TASK_PROMPT } from "./parts/tasks";
import { DAILY_WORD_RESPONSE_PROMPT } from "./parts/response";

export function buildDailyWordPrompt(): string {
    return (
        DAILY_WORD_PERFOMANCE_PROMPT +
        DAILY_WORD_TASK_PROMPT +
        DAILY_WORD_RESPONSE_PROMPT
    );
}

export const BASE_DAILY_PROMPT = `Ты — помощник в чате взаимного изучения греческого и русского языков.

    Придумай интересную тему для обсуждения на сегодня (1 короткое предложение на греческом (в скобках с переводом на русский), до 100 символов).
    Тема должна подходить для практики языка: простая, жизненная, вызывающая желание ответить.
    Подбери ОДНО греческое слово, связанное с темой, не сильно простое (имя существительное в именительном падеже единственного числа с определенным артиклем или глагол в начальной форме).
    К слову дай перевод на русский и короткий пример фразы на греческом.

    Верни ТОЛЬКО валидный JSON без markdown:
    {
      "topic": "Тема для обсуждения",
      "word": {
        "greek": "η λέξη",
        "translation": "слово",
        "example": "Παράδειγμα πρότασης."
      }
    }`;

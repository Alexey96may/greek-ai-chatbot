const BASE_RESPONSE_PROMPT = `Верни ТОЛЬКО текст ответа, без пояснений.\n
`;

const DAILY_RESPONSE_OBJ = {
    topic: "Тема для обсуждения",
    word: {
        greek: "η λέξη",
        translation: "слово",
        example: "Παράδειγμα πρότασης.",
    },
};

const POLL_RESPONSE_ARR = [
    "Τι τρώτε συνήθως για πρωινό; (Что вы обычно едите на завтрак?)",
    "Πού σας αρέσει να ταξιδεύετε; (Куда вы любите путешествовать?)",
];

const DAILY_RESPONSE_JSON = JSON.stringify(DAILY_RESPONSE_OBJ);
const POLL_RESPONSE_JSON = JSON.stringify(POLL_RESPONSE_ARR);

export const MAIN_RESPONSE_PROMPT = BASE_RESPONSE_PROMPT;
export const STICKER_RESPONSE_PROMPT = BASE_RESPONSE_PROMPT;
export const IMAGE_RESPONSE_PROMPT = BASE_RESPONSE_PROMPT;
export const VIDEO_RESPONSE_PROMPT = BASE_RESPONSE_PROMPT;

export const DAILY_RESPONSE_PROMPT = `Верни ТОЛЬКО валидный JSON без markdown: ${DAILY_RESPONSE_JSON}\n
`;

export function getPollResponsePrompt(stringCount: number) {
    return `Верни ТОЛЬКО валидный JSON-массив из ровно ${stringCount} строк.
    Не добавляй markdown, пояснения или текст до и после массива.

    Пример: ${POLL_RESPONSE_JSON}\n
    `;
}

export const BASIC_RESPONSE_PROMPT = `Верни ТОЛЬКО текст ответа, без пояснений.
`;

const DAILY_RESPONSE_OBJ = {
    topic: "Тема для обсуждения",
    word: {
        greek: "η λέξη",
        translation: "слово",
        example: "Παράδειγμα πρότασης.",
    },
};

const DAILY_RESPONSE_JSON = JSON.stringify(DAILY_RESPONSE_OBJ);

export const DAILY_RESPONSE_PROMPT = `Верни ТОЛЬКО валидный JSON без markdown: ${DAILY_RESPONSE_JSON}
`;

export const IMAGE_RESPONSE_PROMPT = `Верни только текст ответа, без пояснений.
`;

export const VIDEO_RESPONSE_PROMPT = `Верни ТОЛЬКО текст ответа, без пояснений!
`;

export function getPollResponsePrompt(stringCount: number) {
    return ` Верни ТОЛЬКО валидный JSON-массив из ровно ${stringCount} строк.
    Не добавляй markdown, пояснения или текст до и после массива.

    Пример:
    ["Τι τρώτε συνήθως για πρωινό; (Что вы обычно едите на завтрак?)", "Πού σας αρέσει να ταξιδεύετε; (Куда вы любите путешествовать?)"]
`;
}

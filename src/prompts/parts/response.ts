export const BASIC_RESPONSE_PROMPT = `Верни ТОЛЬКО текст ответа, без пояснений.
`;

export const DAILY_WORD_RESPONSE_PROMPT = `Верни ТОЛЬКО валидный JSON без markdown:
{
  "topic": "Тема для обсуждения",
  "word": {
    "greek": "η λέξη",
    "translation": "слово",
    "example": "Παράδειγμα πρότασης."
  }
}`;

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

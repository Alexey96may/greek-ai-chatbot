export const FOCUS_CATEGORIES = [
    "бытовые ситуации (транспорт, очередь, соседи, магазин)",
    "гипотетические вопросы (что бы ты сделал, если...)",
    "сравнения и выбор (что лучше: X или Y)",
    "наблюдения за привычками и странностями людей",
    "сезонные и локальные детали (праздники, погода, город)",
    "лёгкие абсурдные или игровые темы",
    "актуальные явления (популярная культура, кино, музыка, интернет-тренды, мемы, технологии, необычные события и повседневные инфоповоды)",
    "социальные привычки и негласные правила (этикет, вежливость, личные границы, странные условности)",
    "ностальгия и воспоминания (детство, школа, старые технологии, привычки прошлых лет)",
    "еда и гастрономические привычки (странные сочетания, вкусы, кулинарные споры)",
    "досуг и развлечения (хобби, игры, путешествия, отдых, необычные увлечения)",
    "человеческие отношения (дружба, общение, знакомства, семейные привычки)",
    "маленькие радости и раздражители (приятные мелочи, повседневные неудобства, странные мелочи жизни)",
    "любопытные факты и неожиданные открытия (необычные явления, парадоксы, интересные особенности окружающего мира)",
    "языки и особенности общения (интересные слова, выражения, сленг, языковые различия, забавные переводы, акценты и особенности разных языков)",
];

export function pickFocusCategory(): string {
    return FOCUS_CATEGORIES[
        Math.floor(Math.random() * FOCUS_CATEGORIES.length)
    ];
}

export function dedupeExact(topics: string[]): string[] {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const t of topics) {
        const key = t.toLocaleLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            result.push(t);
        }
    }
    return result;
}

export function normalizeTopic(t: string): Set<string> {
    return new Set(
        t
            .toLocaleLowerCase()
            .replace(/[^\p{L}\p{N}\s]/gu, " ")
            .split(/\s+/)
            .filter((w) => w.length > 4),
    );
}

export function isSimilar(a: string, b: string): boolean {
    const A = normalizeTopic(a);
    const B = normalizeTopic(b);
    if (A.size === 0 || B.size === 0) return false;
    let overlap = 0;
    for (const w of A) if (B.has(w)) overlap++;
    return overlap / Math.min(A.size, B.size) >= 0.5;
}

export function filterUsableTopics(
    topics: string[],
    recentTopics: string[],
): string[] {
    return topics.filter((topic) => {
        const len = [...topic].length;
        const tooShort = len < 10;
        const tooLong = len > 100;
        const similar = recentTopics.some((recent) => isSimilar(topic, recent));

        if (tooShort || tooLong || similar) {
            const reason = tooShort ? "short" : tooLong ? "long" : "similar";
            console.log(`[poll] dropped (${reason}): ${topic}`);
        }

        return !tooShort && !tooLong && !similar;
    });
}

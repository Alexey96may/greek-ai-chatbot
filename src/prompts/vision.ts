import { VISION_REACTION_COUNT } from "../constants/prompt";

export const TO_VISION_MODEL_PROMPT = `Describe what is in this image in ${VISION_REACTION_COUNT}. Be natural and friendly. Respond in English.`;

export function fromVisionModelPromptBuilder(
    description: string,
    caption?: string,
) {
    return caption
        ? `[Подпись пользователя к фото]: "${caption}"\n[Описание фото от vision-модели]: "${description}"`
        : `[Пользователь отправил фото. Описание фото от vision-модели: "${description}"]`;
}

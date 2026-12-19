import type { Bot } from "grammy";
import OpenAI from "openai";
import type { Env } from "../types";
import { buildMainPrompt } from "../prompts/index";
import type { HistoryMessage } from "../helpers/history";
import { notifyOwner, notifyOwnerPrompt } from "../helpers/notify";
import {
  GEMINI_MODEL,
  GROQ_MODEL,
  GEMINI_BASE_URL,
  GROQ_BASE_URL,
  MAX_AI_TOKENS,
  AI_TEMPERATURE,
  AI_ERROR_RESPONSE_CODES
} from "../constants/ai";

export interface PromptDebugMeta {
  chatId?: number;
  userId?: number;
  username?: string;
}

type Role = "system" | "user" | "assistant";

export async function askAI(
  env: Env,
  text: string,
  context?: string,
  userName?: string,
  topic?: string | null,
  word?: string | null,
  history?: HistoryMessage[],
  bot?: Bot,
  prompt?: string,
  debugMeta?: PromptDebugMeta
): Promise<string> {
  const providers: Array<{ name: string; client: OpenAI; model: string }> = [];

  if (env.GEMINI_API_KEY) {
    providers.push({
      name: "gemini",
      client: new OpenAI({
        apiKey: env.GEMINI_API_KEY,
        baseURL: GEMINI_BASE_URL
      }),
      model: GEMINI_MODEL
    });
  }

  if (env.GROQ_API_KEY) {
    providers.push({
      name: "groq",
      client: new OpenAI({
        apiKey: env.GROQ_API_KEY,
        baseURL: GROQ_BASE_URL
      }),
      model: GROQ_MODEL
    });
  }

  if (providers.length === 0) throw new Error("Нет AI-провайдеров");

  const originalSystemPrompt = prompt ?? buildMainPrompt();

  const systemPrompt = userName
    ? `${originalSystemPrompt}\n\n[Сейчас пишет: ${userName}. Отвечай именно ему/ей, учитывая историю ниже. В истории могут быть сообщения других участников — не путай их с текущим.]`
    : originalSystemPrompt;

  const parts: string[] = [];
  if (topic) parts.push(`[Тема дня в чате: ${topic}]`);
  if (word) parts.push(`[Слово дня: ${word}]`);
  if (context) parts.push(`[Предыдущее сообщение]: "${context}"`);
  parts.push(`[Сообщение]: ${text}`);
  const userMessageContent = parts.join("\n");

  const fullPromptDebug = [
    `[SYSTEM]\n${systemPrompt}`,
    history && history.length > 0
      ? `[HISTORY]\n${history
          .map((m) => `${m.role}${m.name ? ` (${m.name})` : ""}: ${m.text}`)
          .join("\n")}`
      : null,
    `[USER]\n${userMessageContent}`
  ]
    .filter(Boolean)
    .join("\n\n");

  if (bot) {
    await notifyOwnerPrompt(bot, env, fullPromptDebug, debugMeta);
  }

  for (const p of providers) {
    try {
      const messages: Array<{
        role: Role;
        content: string;
      }> = [{ role: "system", content: systemPrompt }];

      if (history && history.length > 0) {
        for (const msg of history) {
          messages.push({
            role: msg.role,
            content: msg.name ? `${msg.name}: ${msg.text}` : msg.text
          });
        }
      }

      messages.push({ role: "user", content: userMessageContent });

      const res = await p.client.chat.completions.create({
        model: p.model,
        messages,
        max_tokens: MAX_AI_TOKENS,
        temperature: AI_TEMPERATURE
      });
      return res.choices[0]?.message?.content?.trim() ?? "";
    } catch (err: any) {
      if (AI_ERROR_RESPONSE_CODES.includes(err?.status)) {
        console.warn(`[AI] ${p.name} недоступен (${err.status}), пробую следующего...`);
        continue;
      }

      if (bot) {
        await notifyOwner(bot, env, `ai:${p.name}`, String(err?.message ?? err));
      }

      throw err;
    }
  }

  if (bot) {
    await notifyOwner(bot, env, "ai:all", "Все AI-провайдеры недоступны");
  }

  throw new Error("Все AI-провайдеры недоступны");
}

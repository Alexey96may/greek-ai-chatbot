export const GEMINI_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/openai/";
export const GEMINI_MODEL = "gemini-3.5-flash-lite";

export const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
export const GROQ_MODEL = "openai/gpt-oss-20b";

export const MAX_AI_TOKENS = 500;
export const AI_TEMPERATURE = 0.7;
export const AI_ERROR_RESPONSE_CODES = [401, 429, 503];

//VOICE AI
const ELEVENLABS_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"; // George
export const VOICE_AI_API_URL = `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}?output_format=opus_48000_64`;

export const VOICE_AI_ID = "eleven_multilingual_v2";
export const VOICE_AI_SETTINGS = {
  stability: 0.5,
  similarity_boost: 0.75,
  speed: 0.9
};

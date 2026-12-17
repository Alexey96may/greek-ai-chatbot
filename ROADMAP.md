Core features already working:
- Daily topic and word of the day (via Cron Trigger)
- Topic voting for tomorrow (evening poll)
- AI conversation (Greek / Russian) without direct mistake correction
- Voice messages: transcription (Groq Whisper) + voice reply (ElevenLabs)
- Photos: description via Z.AI (with Groq fallback)
- Stickers: emoji-based reaction via AI
- YouTube: video analysis from shared links
- Ephemeral commands (`/start`, `/help`, `/word`, `/topic`) — visible only to the caller
- State storage in Cloudflare Workers KV
- Owner error notifications (with 5-minute cooldown)

## Version 0.1.0 (in progress)

- **Migration to Cloudflare D1** — move conversation history and per-user language profiles from ephemeral in-memory `Map` (and avoid `GREEK_KV` write limits) to indexed SQLite tables in D1 (`messages`, `user_profiles`)
- **Personalized AI context** — load recent chat history from D1 and inject each user's target language, known languages, and proficiency level into AI prompts
- **Owner `/debug` telemetry** — expand `/prompt` into `/debug` (`on`/`off`) to send full prompts, AI token usage, and per-request KV/D1 read/write counts in a single `.md` report (without persisting debug logs)
- **Modular prompt architecture** — extract and deduplicate shared base prompt sections across standard AI and vision flows

## Long-term ideas

- Web dashboard for group statistics and user activity
- More languages — add choice of other language pairs (e.g. Greek → English)
- Achievement and points system for active communication
- Support for multiple groups at the same time
- Calendar integration for lesson reminders


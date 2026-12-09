# Roadmap

Development plans for the Greek and Russian language learning bot.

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

## Version 1.0.0

- **Persistent memory** — save message history to KV, not only to memory (currently lost after isolate restart)
- **Moderation commands** — `/mute`, `/unmute`, `/stats` for the group
- **Improved tests** — cover key message processing scenarios
- **CI/CD** — add GitHub Actions for automatic checks on PR

## Long-term ideas

- Web dashboard for group statistics and user activity
- More languages — add choice of other language pairs (e.g. Greek → English)
- Achievement and points system for active communication
- Support for multiple groups at the same time
- Calendar integration for lesson reminders

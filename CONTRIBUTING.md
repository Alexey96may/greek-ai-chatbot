# Contributing

Hi! Thanks for wanting to help the project. Below is a short guide on how to run the bot locally, how the repository is structured, and how to propose changes.

See [ROADMAP.md](./ROADMAP.md) for the current and planned development milestones.

## 1. How to run the project locally

```bash
# 1. Clone the repository
git clone https://github.com/Alexey96may/greek-ai-chatbot.git
cd greek-ai-chatbot

# 2. Install dependencies
npm install

# 3. Copy the environment variables example
cp .env_example .env
# Edit .env — insert your tokens and IDs (do not commit this file!)
```

You will also need a Cloudflare account:

```bash
# 4. Log in to Cloudflare
npx wrangler login

# 5. Create KV namespace
npx wrangler kv namespace create GREEK_KV

# 6. Paste the obtained ID into wrangler.toml in the [[kv_namespaces]] section

# 7. Add secrets (example):
npx wrangler secret put BOT_TOKEN
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put ALLOWED_CHAT_ID
# … and the rest similarly to .env_example

# 8. Run in development mode
npm run dev
```

Tests are run like this:

```bash
npm test
```

TypeScript type check:

```bash
npm run typecheck
```

## 2. Project structure (main)

| Path                               | Purpose                                                                    |
| ---------------------------------- | -------------------------------------------------------------------------- |
| `package.json`                     | Dependencies and scripts (`dev`, `deploy`, `test`, `typecheck` and others) |
| `wrangler.toml`                    | Cloudflare Workers config: KV, cron triggers, logs                         |
| `tsconfig.json`                    | TypeScript compiler settings                                               |
| `.env_example`                     | Example environment variables file (copy to `.env`)                        |
| `.gitignore`                       | What is excluded from git (`node_modules`, `.env`, `todo*` and others)     |
| `README.md`                        | Main project description, installation, features, links                    |
| `LICENSE`                          | Project license                                                            |
| `CONTRIBUTING.md`                  | This contributor guide                                                     |
| `ROADMAP.md`                       | Project development plans                                                  |
| `docs/`                            | Project images (banners etc.)                                              |
| `.github/workflows/`               | GitHub Actions (type check, seasonal banner switch)                        |
| `src/index.ts`                     | Entry point: webhook and cron handler for Cloudflare Workers               |
| `src/types.ts`                     | Environment types (`Env` with tokens, KV etc.)                             |
| `src/state.ts`                     | Bot state management in Workers KV                                         |
| `src/daily.ts`                     | Daily topic and word of the day generation                                 |
| `src/poll.ts`                      | Evening poll for tomorrow's topic                                          |
| `src/scripts/register-commands.ts` | Registration of ephemeral commands in Telegram                             |
| `src/ai/`                          | Interaction with AI providers (text, voice, vision)                        |
| `src/bot/`                         | Bot handlers: commands, photos, voice, stickers, text, YouTube             |
| `src/helpers/`                     | Helper utilities and their tests                                           |
| `src/prompts/`                     | AI prompts (daily topic, photo, poll, YouTube etc.)                        |

## 3. How to submit changes

1. Create a branch from `main` with a clear name, e.g. `feature/add-new-command` or `fix/voice-timeout`.
2. Make your changes and add tests if logic is touched.
3. Make sure `npm test` and `npm run typecheck` pass.
4. Open a Pull Request to the `main` branch. Describe what changed and why.

## 4. Code style

- Language: TypeScript (strict mode `strict: true`).
- Tests: Vitest, test files with `.test.ts` suffix next to sources.
- Commits: short messages using conventional commits, e.g. `feat: …`, `fix: …`, `chore: …`.

# Rob | Chat Manager

A feature-rich Telegram bot built on **Cloudflare Workers** with **KV storage**. Combines chat moderation, economy system, and multiple mini-games — a full-featured open-source alternative to Iris chat manager.

> **Note**: This project was renamed from "John Cena Bot" to "Rob | Chat Manager" in v2.0.0.

---

## ✨ Features

### 🛡 Moderation
- **Ban / Mute / Warn** with durations (30m, 2h, 3d, inf) and reasons
- **Role system** — 7 levels (Jr. Moderator → Owner) with granular permissions
- **Auto-filters** — links, media, stickers, forwards (toggle per chat)
- **Logs & lists** — banlist, mutelist, moderation history
- **Expiry notifications** — auto-informs users when mute/warn expires

### 💰 Economy
- **Balance** — starting 1000 coins
- **Daily bonus** — 500 coins every 24h
- **Transfers** — P2P with @mention or reply
- **Leaderboard** — top 10 richest players

### 🎮 Games (6 mini-games)
| Game | Command | Mechanics | Payout |
|------|---------|-----------|--------|
| **Coin Flip** | `flip heads 100` | Guess heads/tails | 2x |
| **Card Duel** | `duel @user 500` | Higher card wins | 1x (winner takes all) |
| **Dice** | `dice 4 100` | Guess 1-6 | 5x |
| **Slots** | `slots 100` | 3 reels, jackpots | up to 100x |
| **RPS** | `rps @user 100` | Rock-Paper-Scissors vs player | ~1.9x |
| **Quiz** | `quiz` | Trivia questions, streaks | 100 + streak bonus |

### 🌐 Internationalization
- Full **Russian** and **English** support
- Per-chat language setting
- Easy to add new languages (single file)

### ⚙️ Setup Flow
- Founder onboarding in private chat
- Step-by-step: Language → Roles → Filters → Welcome message
- Inline keyboards for smooth UX

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Cloudflare account with Workers + KV enabled
- Telegram Bot Token (from @BotFather)

### Installation

```bash
# Clone & install
git clone https://github.com/yourusername/rob-chat-manager
cd rob-chat-manager
npm install

# Configure secrets
cp .env.example .env
# Edit .env with your BOT_TOKEN and WEBHOOK_SECRET

# Local development
npm run dev

# Deploy to Cloudflare
npm run deploy
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `BOT_TOKEN` | Telegram Bot API token | Yes |
| `WEBHOOK_SECRET` | Random string for webhook validation | Yes |

Set via Wrangler:
```bash
wrangler secret put BOT_TOKEN
wrangler secret put WEBHOOK_SECRET
```

### KV Namespace
Create a KV namespace and update `wrangler.toml`:
```bash
wrangler kv:namespace create "BOT_KV"
# Use the returned ID in wrangler.toml
```

---

## 📖 Usage

### User Commands
```
баланс / balance          — show balance
бонус / daily             — claim daily 500 coins
топ / top                 — top 10 leaderboard
перевод @ник 100 / give   — transfer coins
монетка орёл 50 / flip    — coin flip (2x)
дуэль @ник 500 / duel     — card duel
кубик 4 100 / dice        — guess dice (5x)
слоты 100 / slots         — slot machine
рпс @ник 100 / rps        — rock-paper-scissors
викторина / quiz          — trivia quiz
принять / accept          — accept challenge
отклонить / decline       — decline challenge
правила / rules           — show chat rules
помощь / help             — this list
```

### Admin Commands (require chat admin rights + bot role)
```
бан @ник [срок] [причина] / ban        — ban user
разбан @ник / unban                    — unban
мут @ник [срок] [причина] / mute       — mute
размут @ник / unmute                   — unmute
пред @ник [срок] [причина] / warn      — warn
банлист / banlist                      — list bans
мутлист / mutelist                     — list mutes
логи / logs                            — moderation log
роль @ник 3 / role @user 3             — set admin level (needs level 5+)
правила задать текст / rules set text  — set chat rules (needs level 5+)
```

### Duration Format
- `30m` / `30м` — 30 minutes
- `2h` / `2ч` — 2 hours
- `3d` / `3д` — 3 days
- `inf` / `навсегда` — permanent

### Role Levels
1. **Jr. Moderator** — ban, mute, warn, logs
2. **Moderator** — ban, mute, warn, logs
3. **Sr. Moderator** — ban, mute, warn, logs
4. **Curator** — ban, mute, warn, logs
5. **Administrator** — all above + assign roles
6. **Sr. Administrator** — all above + assign roles
7. **Owner** — chat founder only (cannot be assigned)

---

## 🏗 Architecture

```
src/
├── index.ts                    # Entry point, composition root
├── config/
│   ├── constants.ts            # All magic numbers, limits, enums
│   └── messages.ts             # i18n strings (RU/EN)
├── core/
│   ├── types.ts                # TypeScript interfaces
│   ├── errors.ts               # Domain error classes
│   ├── utils.ts                # Pure utilities
│   ├── i18n.ts                 # Language detection, aliases
│   └── kv.ts                   # Typed KV abstraction
├── domain/
│   ├── user/                   # User entity, repo, service
│   ├── chat/                   # Chat config entity, repo, service
│   ├── moderation/             # Moderation entity, repo, service, expiry tracker
│   ├── economy/                # Economy service (payouts, leaderboard)
│   ├── games/
│   │   ├── coin-flip/          # Coin flip game + handler
│   │   ├── card-duel/          # Card duel + challenge flow
│   │   ├── dice/               # Dice game
│   │   ├── slots/              # Slots with paytable
│   │   ├── rps/                # Rock-Paper-Scissors PvP
│   │   ├── quiz/               # Trivia quiz
│   │   └── games.registry.ts   # Central game registry
│   └── setup/                  # Founder onboarding flow
├── presentation/
│   ├── telegram/
│   │   ├── api.ts              # Telegram API wrapper (typed, retry)
│   │   ├── keyboards.ts        # Inline/reply keyboards
│   │   ├── formatters.ts       # HTML formatting helpers
│   │   └── webhook.ts          # Webhook validation & routing
│   └── commands/
│       ├── command.router.ts   # Command routing
│       ├── user.commands.ts    # Economy, games, info
│       ├── admin.commands.ts   # Moderation, roles, settings
│       ├── setup.commands.ts   # Setup flow
│       └── game.commands.ts    # Challenge acceptance, quiz answers
└── infrastructure/
    ├── scheduler/
    │   └── cron.handler.ts     # Cron job (expiry notifications)
    └── health/
        └── health.check.ts     # /health endpoint
```

### Design Principles
- **Clean Architecture** — domain layer has zero external dependencies
- **Dependency Inversion** — services depend on interfaces, not implementations
- **Single Responsibility** — each file does one thing
- **Type Safety** — strict TypeScript, no `any`
- **Config over Code** — games, roles, limits in config files
- **Meaningful Comments** — only *why*, never *what*

---

## 🧪 Development

```bash
# Type checking
npm run typecheck

# Linting
npm run lint

# Formatting
npm run format

# Tests
npm run test
npm run test:watch
npm run test:coverage
```

---

## 📦 Deployment

```bash
# Dry run
npm run deploy:dry

# Production deploy
npm run deploy
```

### Custom Domain (optional)
```bash
wrangler custom-domain add bot.yourdomain.com
```

---

## 🤝 Contributing

1. Fork the repo
2. Create feature branch (`git checkout -b feature/amazing-game`)
3. Follow code style (`npm run format && npm run lint`)
4. Add tests for new functionality
5. Submit PR

### Adding a New Game
1. Create `src/domain/games/new-game/` with `game.ts` (logic) and `handler.ts` (orchestration)
2. Implement `GameHandler` interface from `game.types.ts`
3. Register in `games.registry.ts`
4. Add command aliases in `config/messages.ts`
5. Add help text in `config/messages.ts` (both languages)

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgments

- Built with [Cloudflare Workers](https://workers.cloudflare.com/)
- Telegram Bot API via native fetch
- Inspired by Iris chat manager and classic IRC bots
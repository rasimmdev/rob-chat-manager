# Contributing to Rob | Chat Manager

Thanks for considering a contribution! This document outlines the process and standards.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/rob-chat-manager`
3. Install dependencies: `npm install`
4. Create a feature branch: `git checkout -b feature/your-feature-name`

## Development Workflow

### Code Style
- **TypeScript strict mode** — all code must pass `npm run typecheck`
- **ESLint + Prettier** — run `npm run format && npm run lint` before committing
- **No `any`** — use proper types, even if it takes longer
- **Meaningful comments** — explain *why*, not *what*

### Commit Messages
Use conventional commits:
```
feat: add dice game
fix: handle expired quiz sessions correctly
docs: update README with new commands
refactor: extract game registry pattern
test: add unit tests for economy service
```

### Testing
- All new features need tests
- Run `npm run test` before pushing
- Aim for meaningful coverage — test behavior, not implementation

### Pull Requests
1. Ensure all checks pass (typecheck, lint, tests)
2. Update documentation if needed
3. Keep PRs focused — one feature/fix per PR
4. Link related issues

## Architecture Guidelines

### Adding a New Game
1. Create `src/domain/games/new-game/` with:
   - `game.ts` — pure logic (no side effects, fully testable)
   - `handler.ts` — orchestration (KV, economy, Telegram)
2. Implement `GameHandler` interface from `game.types.ts`
3. Register in `games.registry.ts`
4. Add command aliases in `config/messages.ts` (both RU/EN)
5. Add help text in `config/messages.ts`
6. Write unit tests in `tests/unit/games/`

### Adding a New Domain Feature
1. Create entity, repository, service in `src/domain/feature/`
2. Keep domain pure — no Telegram/KV imports
3. Use dependency inversion — inject repositories into services
4. Add integration tests

### Configuration
- All magic numbers go in `config/constants.ts`
- All user-facing strings in `config/messages.ts`
- No hardcoded values in business logic

## Code Review Checklist

- [ ] TypeScript compiles without errors
- [ ] ESLint passes
- [ ] Prettier formatting applied
- [ ] Tests added and passing
- [ ] Documentation updated
- [ ] No console.log/debugger left in code
- [ ] No `any` types introduced
- [ ] Domain layer has no external dependencies
- [ ] Comments explain *why*, not *what*

## Reporting Issues

Use GitHub Issues with:
- Clear title and description
- Steps to reproduce
- Expected vs actual behavior
- Environment details (Node version, Cloudflare Workers version)

## Questions?

Open a Discussion or reach out to maintainers.

---

Thank you for contributing! 🎮
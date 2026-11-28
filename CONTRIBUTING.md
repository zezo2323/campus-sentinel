# Contributing

## Setup
```bash
cp .env.example .env
docker compose up --build
```

## Conventions
- Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- Backend: format with `ruff`/`black`, type-check where practical.
- Frontend: `npm run build` must pass; no `any` without a comment.
- Every mutating API endpoint must write an audit log entry and enforce RBAC.
- Never commit secrets. `.env` is git-ignored.

## Pull requests
Describe what changed, how you tested it (`docker compose up` from clean, auth 401/403 checks), and add screenshots for UI changes.

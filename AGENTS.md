# Codex Cloud Guide

## Project

This repository contains a React 19, TypeScript, Tailwind CSS, Vite portfolio and its Node CMS API. Production data lives in Supabase and production hosting lives in Vercel.

## Setup

Codex Cloud can install dependencies automatically with pnpm. If a manual setup script is needed, use:

```bash
pnpm install --frozen-lockfile
```

Do not copy production credentials into the repository. Configure runtime values as environment variables or secrets in the relevant cloud service.

## Verification

Run these checks after code changes:

```bash
pnpm run typecheck
pnpm run build
```

The Vite build currently emits non-fatal sourcemap location warnings for some UI modules. A successful build exits with code 0 and writes the client bundle to `dist/public`.

## Code Conventions

- Reuse existing components and Tailwind patterns before adding abstractions.
- Keep public website changes responsive and accessible.
- Keep admin routes protected by the existing server-side session flow.
- Never commit `.env`, Supabase service-role keys, database passwords, or admin passwords.
- Do not replace Supabase production persistence with the local JSON fallback.

## Deployment

- GitHub repository: `anderson10talenta-byte/portofoliojr`
- Vercel project: `portofoliojr`
- Supabase project ref: `ndbytpnjjodsyizpzpfj`

Cloud tasks should normally commit changes to a branch and open a pull request. Vercel can deploy the merged default branch automatically.

# PickleLlama Website

Marketing website for PickleLlama - AI/automation consulting for mid-market companies.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React, TypeScript
- **Content:** MDX files in `web/content/`, checked by `npm run validate`
- **Hosting:** AWS Amplify (ca-central-1), built from `main`
- **Styling:** Tailwind CSS + shadcn/ui
- **Package manager:** npm, Node 22 (as `amplify.yml` uses)

There is no database, sign-in or back end: every page is content or a tool that runs in the browser. `terraform/` no longer matches the live site and must not be applied (see [CLAUDE.md](./CLAUDE.md)).

## Local Development

```bash
cd web
npm ci --include=dev
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables are needed.

## Project Structure

```
/web
├── /src/app        # Next.js App Router pages
├── /src/components # React components
├── /src/lib        # Utilities
├── /content        # MDX content (Daily Llama, case studies, reports)
├── /messages       # English and Spanish text
├── /public         # Static assets
└── /scripts        # Content validation and tests
/terraform          # Old infrastructure code, do not apply
```

## Publishing safely

- Change the site by pull request only. [CLAUDE.md](./CLAUDE.md) holds the rules for agents and for the Daily Llama.
- Every pull request runs lint, type check, content validation, tests and a build ([check.yml](./.github/workflows/check.yml)). Run the content check yourself with `cd web && npm run validate`.
- A story with `published: false` stays in the repo and is not shown on the site.

## Documentation

- [Implementation Plan](./PLAN.md)
- [Technical Requirements](../Marketing/internal%20docs/website-technical-requirements.md)
- [Functional Requirements](../Marketing/internal%20docs/website-functional-requirements.md)

## Deployment

Amplify builds and publishes every push to `main` within minutes (`amplify.yml`). There is no staging branch and there are no preview environments; every change goes by pull request and `check.yml` must be green.

# Rules for agents working on home-2.0 (picklellama.studio)

## Hard rules
- **Change the site only by pull request.** Never push to `main`. A push to `main` is a release: Amplify builds and publishes it within minutes.
- **Never run Terraform** (`terraform/`). It no longer matches the live site and would try to recreate the database that was removed on purpose.
- **Region is ca-central-1**, not the studio default.
- **npm and Node 22**, as `amplify.yml` uses them (`nvm use 22`, `npm ci`, `npm run build`; the app is in `web/`, with `package-lock.json`). Do not add another package manager's lockfile.

## Before you open a pull request
Run from `web/`: `npm run lint`, `npx tsc --noEmit`, `npm run validate`, `npm test`, `npm run build`. The same steps run on every pull request in `.github/workflows/check.yml`; a red check means do not merge.

## Content
All stories live in `web/content/`: `gazette/` (the Daily Llama), `case-studies/`, `reports/`. Gazette issues are listed in `web/content/gazette/issues.json`. Mascot pictures are in `web/public/brand/mascot/`.

`npm run validate` (in `web/`) checks every `.mdx` file and names the file and field that is wrong. `npm run build` runs it first, so a bad story cannot build.

It fails when:
- `title`, `description` or `date` is missing, or the date does not parse;
- a Gazette story lacks `issue`, `order` or `section`;
- `section` is not one of the five below;
- `art` is not a file in `web/public/brand/mascot/`;
- `issue` or `order` is not a positive whole number;
- two stories in one issue share an `order`.

### Drafts
Set `published: false` to keep a story in the repo without showing it. A draft is not listed, not built into the static pages and its URL answers 404. Set `published: true` to publish it, with no other change. (`unlisted: true` is different: hidden from lists, still reachable by its link.)

### The Daily Llama
- Five sections only: `News`, `Investigation`, `Sighting`, `Archive`, `From the desk of`.
- No real company or real person is named. The paper is satire; events are fictional.
- `From the desk of` is John's own voice. Do not write it unless John dictated it.
- Do not change `issues.json` (issue number, date, name) unless asked.
- Only the three existing mascot pictures may be used for `art`; do not generate new pictures of the Llama.

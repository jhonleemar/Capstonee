# CSDO-OMS

Office Operations Management System for the Cultural and Sports Development Office, MSU-Naawan.

A Vite + TypeScript project. The data is kept in memory (see `src/app/data.js`), so a refresh resets it.

## Run it

You need Node.js 22 (see `.nvmrc`).

```
npm install
npm run dev
```

Open http://localhost:5173. Use `npm run dev -- --host` to open it from a phone or inside a container.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with instant reload |
| `npm run build` | Type-checks, then builds the site into `dist/` |
| `npm run preview` | Serves `dist/` to check the built site |
| `npm run lint` | Runs ESLint |

`npm install` also creates `package-lock.json`. Commit it.

## Deployment

**Live site:** `https://<project-name>.vercel.app` (replace this with your link after the first deploy)

![CI](https://github.com/<username>/<repository>/actions/workflows/ci.yml/badge.svg)

### How the pipeline works

```
feature branch  ->  Pull Request  ->  GitHub Actions (CI)  ->  review + merge to main  ->  Vercel (CD)  ->  live site
                                      install, lint, test, build                          preview link on a PR,
                                      + Docker image build                                production when main changes
```

- **CI (GitHub Actions)** is `.github/workflows/ci.yml`. On every push and pull request to `main` it installs the packages with `npm ci`, lints, runs tests if there are any, and builds. A second job checks that the Docker image builds. The check to require on `main` is named `build-and-test`.
- **CD (Vercel)** builds the site from GitHub and publishes it. `vercel.json` sets the Vite build and the `dist` output.
- **Node 22** is used everywhere: CI, Docker, and `.nvmrc`. Run `node -v` and make sure it starts with 22.

### One-time setup

1. **Commit the lock file.** Run `npm install`, then commit `package-lock.json`. CI uses `npm ci`, which needs it.
2. **Check the build on your computer:** `npm ci` then `npm run build`. It must finish without errors.
3. **Push the project to GitHub.** The workflow is already in `.github/workflows/ci.yml`. Open a pull request and wait for the green check (Actions tab).
4. **Protect `main`:** Settings > Branches > Add branch protection rule. Pattern `main`, tick *Require a pull request before merging* and *Require status checks to pass*, then select `build-and-test`. If GitHub doesn't allow this on your plan, agree on a team rule: never merge a red pull request.
5. **Deploy on Vercel:** sign up at vercel.com with GitHub, then Add New > Project and import the repository. Leave the defaults (Framework Vite, build `npm run build`, output `dist`). Press Deploy.
6. **Verify the live site** in a private window: the page loads with its styles and logo, there are no red errors in the console (F12), you can sign in, and refreshing the page doesn't show a 404.

On the free Vercel plan, use a public repository or one under a personal account, and let the Vercel account owner merge to `main`.

### Everyday workflow

```
git checkout main && git pull
git checkout -b feat/short-description
# make a change
git add . && git commit -m "feat: short description"
git push -u origin feat/short-description
```

Open a pull request. When the CI check is green, open the Vercel preview link from the bot's comment and check your change. Merge. Vercel publishes it to the live site in a minute or two. Commit messages follow Conventional Commits: `feat:`, `fix:`, `docs:`, `ci:`.

### Environment variables

Never commit passwords, keys, or `.env` files. `.gitignore` already ignores `.env`. Copy `.env.example` to `.env` for local use, and add the same names in Vercel under Settings > Environment Variables. Vite only exposes names that start with `VITE_`. After changing a variable in Vercel, redeploy. The app has no backend yet, so there are none to set. Once it has one, the deployed site must never call `http://localhost`.

### Roll back

In Vercel, open the project, then Deployments. Find an earlier deployment marked Ready that worked, open its menu, and choose Instant Rollback (or Promote to Production). Then fix the bug in a new branch and pull request.

### Docker

```
docker compose up --build
```

Open http://localhost:8080. The image builds the site, then serves it with nginx.

### If something fails

| What you see | Likely cause and fix |
|---|---|
| `npm ci` says the lock file is missing or out of date | Run `npm install` and commit `package-lock.json`. |
| Workflow doesn't appear in the Actions tab | The file must be exactly `.github/workflows/ci.yml` and pushed. |
| "Invalid workflow file" | Wrong indentation or Tab characters. Use 2 spaces. |
| Passes on your computer, fails in CI | Different Node version, or a file name with different capital letters (Windows ignores them, Linux doesn't). |
| Lint step is red | Run `npm run lint` locally and fix the messages. Don't remove the step. |
| Vercel: "Command npm run build exited with 1" | Read the first error in the build log, reproduce it with `npm run build`, fix, push. |
| Blank page on the live site | Check the console (F12), the Framework Preset and Root Directory in Vercel. |
| A push doesn't trigger a Vercel deployment | Check Project > Settings > Git, and that the production branch is `main`. |

## Demo accounts

Choose the role on the sign-in page first.

| Role | Username | Password |
|---|---|---|
| Administrator | `admin` | `admin123` |
| CSDO Staff | `staff` | `staff123` |
| Coach / Adviser | `coach` | `coach123` |
| Student | `student` | `student123` |

These are demo logins for the prototype only. Real authentication belongs on a server.

## Folder guide

```
public/             logo.png, copied as-is
src/
  main.ts           entry point: loads the styles, then the app scripts
  styles/           base, login, components, dialogs, polish, theme, responsive
  app/
    utils.js        shared helpers (DOM, escaping, logging, toasts, lookups)
    data.js         demo data, roles, permissions, menu names
    modal.js        modal form, delete confirmation, validation
    auth.js         login and sign out
    navigation.js   routing, sidebar menu, render dispatcher
    views/          one file per screen: dashboard, profiles, organizations,
                    attendance, stipends, feedback, borrowing, reservations,
                    notifications, audit
index.html          page layout: login, app shell, dialog, toasts
vite.config.ts      Vite settings
tsconfig*.json      TypeScript settings
eslint.config.js    lint rules
Dockerfile, docker-compose.yml, nginx.conf, .dockerignore   Docker setup
vercel.json         Vercel settings
.github/            ci.yml (CI), pull request template, Dependabot
.env.example        sample environment variables
.nvmrc              Node version
```

Style files apply in the order `main.ts` imports them, and later files override earlier ones.

## How the scripts connect

The files in `src/app/` are plain JavaScript. They were written to share one global scope, so each file ends with a line that shares its names through `globalThis`, and the shared state (`me`, `view`, `arg`) lives there too. Keep the import order in `src/main.ts`: `utils.js` and `data.js` come first.

TypeScript is set up (`allowJs`), but these files are bundled, not type-checked. To move a file to TypeScript, rename it to `.ts`, add types, and replace its names on `globalThis` with real `import` and `export` lines.

## Roles

- **Administrator**: everything, including deleting records, adding groups and coaches, and the audit trail.
- **CSDO Staff**: adds students and members, approves borrowing requests and sets their dates, approves facility reservations and cancellations, adds events, reads coach feedback.
- **Coach / Adviser**: manages their group's members, rules, chart, attendance, and awards. Encodes grades, completes the standard questionnaire, and approves eligible students for stipends. Requests items and facilities.
- **Student**: views profiles, requests items and facilities, rates their coach anonymously, follows stipend status.

## Dates

The system uses the real date from the device. Sample records in `src/app/data.js` are placed relative to today (`rel(3)` means three days from now). Academic term labels such as "1st Semester 2026-2027" are plain text in that file, so change them each term.

## Next steps

Replace the in-memory `DB` in `src/app/data.js` with calls to a backend API, and move login and permission checks to the server.

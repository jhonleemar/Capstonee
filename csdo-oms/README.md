# CSDO-OMS

Office Operations Management System for the Cultural and Sports Development Office, MSU-Naawan.

A Vite + TypeScript project. The data is kept in memory (see `src/app/data.js`), so a refresh resets it.

## Run it

You need Node.js 20 or newer.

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

## Run it with Docker

```
docker compose up --build
```

Open http://localhost:8080. The image builds the site, then serves it with nginx (`nginx.conf`).

## Deploy to Vercel

Import the repository in Vercel. `vercel.json` already sets the Vite build and the `dist` output folder.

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

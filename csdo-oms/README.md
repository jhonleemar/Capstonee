# CSDO-OMS

Office Operations Management System for the Cultural and Sports Development Office, MSU-Naawan.

This is a front-end prototype in plain HTML, CSS, and JavaScript. It has no build step and no dependencies. Data lives in memory, so a refresh resets it.

## Run it

You need Node.js 20 or newer. There is nothing to install, because the dev server uses only Node's built-in modules.

```
npm run dev
```

Open http://localhost:5173. The page refreshes by itself when you save a file.

- `npm run dev -- --host` also listens on the network. Use it in GitHub Codespaces, containers, or to open the site on a phone.
- `PORT=3000 npm run dev` uses another port (on Windows PowerShell: `$env:PORT=3000; npm run dev`).
- `npm run build` copies the site into `dist/`.
- `npm run preview` serves `dist/` so you can check the built version.

Without Node, you can still open `index.html` directly in a browser.

## Publish on GitHub Pages

The workflow in `.github/workflows/pages.yml` builds and publishes the site every time you push to `main`. Turn it on once:

1. Push the project to a GitHub repository.
2. Open the repository's Settings, then Pages.
3. Under Build and deployment, set Source to **GitHub Actions**.

After the next push, the site is at `https://<your-username>.github.io/<repository-name>/`.

## Dates

The system uses the real date from the device, so the calendar, reminders, overdue checks, and "Today is..." line are always current. The sample records in `js/data.js` are placed relative to today (`rel(3)` means three days from now), so the demo always looks fresh. Academic term labels such as "1st Semester 2026-2027" are plain text in `js/data.js`; change them each term.

## Demo accounts

| Role | Username | Password |
|---|---|---|
| Administrator | `admin` | `admin123` |
| CSDO Staff | `staff` | `staff123` |
| Coach / Adviser | `coach` | `coach123` |
| Student | `student` | `student123` |

These are demo logins for the prototype only. Real authentication belongs on a server.

## Structure

```
package.json          npm scripts (dev, build, preview)
scripts/              dev-server.js (live reload) and build.js
.github/workflows/    pages.yml publishes to GitHub Pages
index.html            page shell: login screen, app layout, dialog, toasts
css/                  styles, loaded in this order (later files override earlier ones):
  base.css            tokens, resets, buttons, forms
  login.css           sign-in screen
  components.css      sidebar, cards, tables, calendar, org chart, profiles
  dialogs.css         dialogs, toasts, responsive rules
  polish.css          spacing and typography refinements
  theme.css           dark teal canvas with light-blue surfaces
  responsive.css      phones, tablets, and touch screens (slide-in menu, stacked tables)
assets/logo.png       logo with transparent background
js/utils.js           shared helpers (DOM, escaping, logging, toasts, lookups)
js/data.js            demo data, roles, permissions, menu names
js/modal.js           modal form, delete confirmation, validation
js/auth.js            login and sign out
js/navigation.js      routing, sidebar menu, render dispatcher
js/views/             one file per screen:
  dashboard.js        home, calendar, upcoming events
  profiles.js         student and coach profiles, awards
  organizations.js    rules, organization chart, members
  attendance.js       attendance per organization or sport
  stipends.js         system recommendations, standard questionnaire, coach-encoded grades, coach approval
  feedback.js         anonymous coach ratings
  borrowing.js        specific items, staff approval with start and end date and time, cancellation approval, due reminders
  reservations.js     date-range requests with approval letter, cancellation and reschedule approvals, reminders
  notifications.js    notices for students and coaches
  audit.js            audit trail
```

Scripts are plain `<script>` files that share one global scope, so the load order in `index.html` matters. Keep `utils.js` and `data.js` first.

## Roles

- **Administrator**: everything, including deleting records, adding groups and coaches, and the audit trail.
- **CSDO Staff**: adds students and members, reviews stipend approvals, approves or declines borrowing and reservations, adds events, reads coach feedback.
- **Coach / Adviser**: manages their own group's members, rules, chart, attendance, and awards. Encodes grades, completes the questionnaire, and approves eligible students for stipends. Cannot see feedback.
- **Student**: views profiles, requests items and facilities, rates their coach anonymously, follows stipend status.

## Next steps

Replace the in-memory `DB` in `js/data.js` with calls to a backend API, and move login and permission checks to the server.

# CSDO-OMS

Office Operations Management System for the Cultural and Sports Development Office, MSU-Naawan.

This is a front-end prototype in plain HTML, CSS, and JavaScript. It has no build step and no dependencies. Data lives in memory, so a refresh resets it.

## Run it

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000.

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
index.html            page shell: login screen, app layout, dialog, toasts
css/                  styles, loaded in this order (later files override earlier ones):
  base.css            tokens, resets, buttons, forms
  login.css           sign-in screen
  components.css      sidebar, cards, tables, calendar, org chart, profiles
  dialogs.css         dialogs, toasts, responsive rules
  polish.css          spacing and typography refinements
  theme.css           dark teal canvas with light-blue surfaces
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

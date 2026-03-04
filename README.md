# hwe

Hospital Data Explorer

Individual Assignment — Web Development, Spring 2026

---

## Overview

You have two weeks of Flask and two weeks of React under your belt. This assignment puts them together — a Flask JSON API backed by a real database, with a React front end that fetches from it.

The database is the same one used in the Hospital Quality Explorer project. Getting familiar with it now, on your own, is the point — whether you continue with the team project or not, you'll have built something real with real data.

---

## Getting the Database

Download `hospital_quality.db` from Canvas (Files → Homework → hw-hqe) and place it in your `server/` directory before you start.

**Do not commit it to your repo** — it's over 150 MB. Add it to `.gitignore`:

```
hospital_quality.db
```

---

## What You're Building

A two-part full-stack app:

- **`server/`** — a Flask app that serves JSON from `hospital_quality.db`
- **`client/`** — a Vite + React app that fetches from the Flask API and displays results

You are not building the full Hospital Quality Explorer. You are building a small, working slice of it.

---

## Part 1 — Flask API

Structure your Flask app the same way as the tutorial (app factory, `get_db()`, blueprints). The database connection should be **read-only**.

### Connect to the database read-only

```python
import sqlite3
from flask import current_app, g

def get_db():
    if 'db' not in g:
        g.db = sqlite3.connect(
            current_app.config['DATABASE'],
            uri=True,
            detect_types=sqlite3.PARSE_DECLTYPES
        )
        g.db.row_factory = sqlite3.Row
    return g.db
```

Use `DATABASE = "file:hospital_quality.db?mode=ro"` in your config. This opens the database read-only — appropriate since the ETL owns this file, not your app.

### Routes to implement

#### `GET /api/hospitals`

Returns a JSON array of hospitals. Accepts an optional `state` query parameter.

```
GET /api/hospitals?state=ME
```

Each hospital in the response should include at minimum:
- `facility_id`
- `facility_name`
- `citytown`
- `state`
- `hospital_overall_rating`

Limit results to 50 rows so the response stays manageable.

#### `GET /api/hospitals/<facility_id>`

Returns a JSON object with full detail for one hospital — all columns from the `hospitals` table.

#### `GET /api/states`

Returns a JSON array of state abbreviations that have at least one hospital, sorted alphabetically. You'll use this to populate a dropdown in the React app.

### A note on nulls

All columns in `hospital_quality.db` are stored as `TEXT`. Values that aren't available are stored as SQL `NULL` (not the string `"Not Available"` — the ETL already converted those). In Python, SQL `NULL` comes back as `None`, which `json` serializes as `null`. No special handling needed — just be aware of it.

### Run your API

```bash
cd server
flask --app app run --port 5000
```

Test your routes in the browser or with `curl` before moving on to the React side.

---

## Part 2 — React Front End

Create a Vite + React app in `client/`. It should have **two views** — a search/list view and a detail view. You do not need React Router; you can switch between views with a state variable.

### Search view

- A dropdown to select a state (populated by fetching `/api/states`)
- A list of hospitals returned by `/api/hospitals?state=XX`
- Each hospital in the list is clickable

### Detail view

- Fetch `/api/hospitals/<facility_id>` and display the hospital's information
- Include a back button to return to the list

### Fetching from Flask

Your Vite dev server runs on port 5173 and your Flask server runs on port 5000. Configure a proxy in `vite.config.js` so that `fetch('/api/...')` works without CORS issues:

```js
export default {
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:5000'  // use 127.0.0.1, not localhost — on macOS, localhost resolves to ::1 (IPv6) but Flask binds to 127.0.0.1 (IPv4)
    }
  }
}
```

### Keep it simple

No CSS framework required. A plain stylesheet is fine. The goal is a working app, not a polished one.

---

## Running the App

```bash
# Terminal 1
cd server
flask --app app run --port 5000

# Terminal 2
cd client
npm run dev
```

---

## What to Submit

Push to your individual GitHub Classroom repo with this structure:

```
your-repo/
├── server/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── db.py
│   │   └── api.py
│   └── hospital_quality.db   ← do NOT commit this (add to .gitignore)
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   └── ...
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## What We're Looking For

- Flask API returns valid JSON from the real database
- React app fetches from the API and renders results
- Clicking a hospital loads its detail view
- Both parts run locally from your README instructions
- Code is organized the way the tutorial taught you — no spaghetti

This does not need to be impressive. It needs to work and it needs to be yours.

---

## On LLM Tools

For this assignment, try to write the code yourself. The Flask patterns are ones you've seen; the React patterns are ones you've practiced. If you do use an LLM, don't trust it — run the code, check the results, and make sure you can explain every line. You will be asked about this code in class.

---

## Data Dictionary — `hospitals` table

This is the only table you need for this assignment. All columns are `TEXT`; `NULL` means the value wasn't available.

### Identity and location

| Column | Description |
|--------|-------------|
| `facility_id` | CMS Certification Number — unique identifier, join key across all tables |
| `facility_name` | Hospital name |
| `address` | Street address |
| `citytown` | City or town |
| `state` | Two-letter state abbreviation |
| `zip_code` | ZIP code |
| `countyparish` | County or parish name |
| `telephone_number` | Phone number |

### Hospital characteristics

| Column | Description |
|--------|-------------|
| `hospital_type` | e.g. `Acute Care Hospitals`, `Critical Access Hospitals` |
| `hospital_ownership` | e.g. `Voluntary non-profit - Private`, `Government - State` |
| `emergency_services` | `Yes` or `No` |
| `meets_criteria_for_birthing_friendly_designation` | `Y` or `NULL` |

### Overall rating

| Column | Description |
|--------|-------------|
| `hospital_overall_rating` | Star rating `1`–`5` as a string, or `NULL` |
| `hospital_overall_rating_footnote` | Explanation if rating is missing |

### Summary measure counts

The remaining columns are counts of how many measures a hospital was rated on, and how many were better/worse/no different than the national rate — grouped by category (mortality, safety, readmissions, patient experience, timely care). You don't need these for the homework, but they're there if you want to explore.

---

## Looking Ahead

If you continue with the team project, you'll have explored the database independently before the group work starts. The queries you wrote here are the same ones that go into v0.1 — you won't be starting from scratch. Either way, you've built a working full-stack app with a real dataset.

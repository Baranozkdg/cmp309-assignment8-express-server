# Assignment 8 — Study Programme Information Server

**Student:** Baran Ozakdag (230408039@st.biruni.edu.tr)

## How to install and run

```bash
npm install
npm start        # http://localhost:3000
# or, with automatic restart:
npm run dev
```

Set `PORT` to use another port, for example in PowerShell:
`$env:PORT=4000; npm start`. The server resolves `public/` relative to `server.js`
(`import.meta.url`), so it works no matter which folder you start it from.

## File organization

```
assignment8/
├── public/
│   ├── index.html   Programme introduction and one button per route
│   ├── styles.css   External stylesheet
│   └── app.js       External script using fetch() with relative URLs
├── server.js        Express 5 app: middleware, routes, static files, 404 fallback
├── package.json     "type": "module", start and dev scripts, express dependency
├── package-lock.json
├── .gitignore       Excludes node_modules/ and .env
└── README.md
```

## Routes

| Method and path | Behaviour |
| --- | --- |
| `GET /` | Serves `public/index.html` through `express.static` |
| `GET /hello` | Plain text greeting with the student's name |
| `GET /robots.txt` | Plain text `User-agent` / `Disallow` rules with `text/plain` content type |
| `GET /old-page` | `302` redirect to `/hello` |
| `GET /api/courses` | JSON array of four courses with `id`, `title`, `credits` |
| `GET /api/status` | JSON `{ status, nodeVersion, uptimeSeconds }` from the running process |
| `GET /api/headers` | JSON echoing the request's `User-Agent` and `Accept` headers |
| `POST /api/subscribe` | Status `201` with `{ "subscribed": true }` |
| `GET /api/admin` | Status `403` with `{ "error": "Forbidden" }` |
| `GET /api/stats` | JSON `{ "requestsServed": <number> }` |
| Anything else | `404`: JSON `{ "error": "Not found" }` under `/api`, plain text otherwise |

## Middleware and counting rules

Two middlewares are registered before `express.static` and all routes:

1. `requestLogger` prints `[ISO timestamp] METHOD URL` for every request and calls `next()`.
2. `requestCounter` increments `requestCount` and calls `next()`.

`GET /api/stats` returns the counter. **Every request that reaches the Express app is counted**:
API calls, the HTML page, CSS/JS files, `/robots.txt`, redirects, and 404 responses. Because the
counter runs before the route, the `/api/stats` request itself is included in the number it
returns. This gives one simple, honest measure of all requests the server has served since it
started. The logger is placed first so that every request that is counted is also logged; both
run before static files and routes so no request can skip them.

## Testing evidence (curl --include)

Evidence, reasoning answers and self-study notes are added in the next commit.

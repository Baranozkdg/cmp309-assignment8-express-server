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

Captured with `PORT=4108` (default in code is 3000) on 18 December 2026. The server was started with `npm start` in `assignment8/`.

### Successful JSON response — GET /api/courses

```bash
$ curl -i -X GET http://localhost:4108/api/courses
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 221
ETag: W/"dd-09oGLx4QGjTDqd9hee/IE/rCjco"
Date: Fri, 18 Dec 2026 18:09:30 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":1,"title":"Web Programming","credits":4},{"id":2,"title":"Database Management Systems","credits":3},{"id":3,"title":"Software Engineering","credits":3},{"id":4,"title":"Data Structures and Algorithms","credits":4}]
```

### 201 response — POST /api/subscribe

```bash
$ curl -i -X POST http://localhost:4108/api/subscribe
```

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 19
ETag: W/"13-oWAPIqDXuocNexKhPYW9ayyk98c"
Date: Fri, 18 Dec 2026 18:09:30 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"subscribed":true}
```

### 403 response — GET /api/admin

```bash
$ curl -i -X GET http://localhost:4108/api/admin
```

```http
HTTP/1.1 403 Forbidden
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-TLNzmZqKxaTuFdX/dVWWPBu44/c"
Date: Fri, 18 Dec 2026 18:09:30 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Forbidden"}
```

### Redirect — GET /old-page (302 to /hello)

```bash
$ curl -i -X GET http://localhost:4108/old-page
```

```http
HTTP/1.1 302 Found
X-Powered-By: Express
Location: /hello
Vary: Accept
Content-Type: text/plain; charset=utf-8
Content-Length: 28
Date: Fri, 18 Dec 2026 18:09:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

Found. Redirecting to /hello
```

### 404 on an /api path — GET /api/does-not-exist

```bash
$ curl -i -X GET http://localhost:4108/api/does-not-exist
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-bm7tJgu8FHlq5QU+Y6gDxOGPfRc"
Date: Fri, 18 Dec 2026 18:09:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Not found"}
```

### 404 on a non-API path — GET /no-such-page

```bash
$ curl -i -X GET http://localhost:4108/no-such-page
```

```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 14
ETag: W/"e-vDAjs2Bjp2gdskaBRytU+hHw1Ow"
Date: Fri, 18 Dec 2026 18:09:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

Page not found
```

### Plain text hello — GET /hello

```bash
$ curl -i -X GET http://localhost:4108/hello
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 33
ETag: W/"21-YkhLoeoAt3+UER3SxLIXaQxS8zI"
Date: Fri, 18 Dec 2026 18:09:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

Hello from Baran Ozakdag's server
```

### Plain text robots.txt — GET /robots.txt

```bash
$ curl -i -X GET http://localhost:4108/robots.txt
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 29
ETag: W/"1d-UZcjPaCWUKiPkB7rDJ+WN4Nckuw"
Date: Fri, 18 Dec 2026 18:09:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

User-agent: *
Disallow: /api
```

### Status JSON — GET /api/status

```bash
$ curl -i -X GET http://localhost:4108/api/status
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 57
ETag: W/"39-7LWyvXVbRSidT/hgCPCqZcQdgxs"
Date: Fri, 18 Dec 2026 18:09:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"ok","nodeVersion":"v25.9.0","uptimeSeconds":1}
```

### Headers echo — GET /api/headers

```bash
$ curl -i -X GET http://localhost:4108/api/headers -H "User-Agent: curl-demo/1.0" -H "Accept: application/json"
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 58
ETag: W/"3a-QyrfX1Q6jCPyCDabepuDG7C3wTY"
Date: Fri, 18 Dec 2026 18:09:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"user-agent":"curl-demo/1.0","accept":"application/json"}
```

### Request counter — GET /api/stats

```bash
$ curl -i -X GET http://localhost:4108/api/stats
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-XADNjQJqYA5DbnqtF5I95TyZxo0"
Date: Fri, 18 Dec 2026 18:09:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"requestsServed":11}
```

### Static page — GET /

```bash
$ curl -i -X GET http://localhost:4108/
```

```http
HTTP/1.1 200 OK
X-Powered-By: Express
Accept-Ranges: bytes
Cache-Control: public, max-age=0
Last-Modified: Fri, 18 Dec 2026 17:45:22 GMT
ETag: W/"8d7-1a28a422f2d"
Content-Type: text/html; charset=utf-8
Content-Length: 2263
Date: Fri, 18 Dec 2026 18:09:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Study Programme Information Server</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="page">
    <header>
      <h1>Study Programme Information Server</h1>
... (HTML body truncated in this README)
```


## Reasoning questions

1. **Route order.** I moved the 404 fallback to the top of `server.js` in a copy of the
   server and requested `GET /hello`. It returned `404 Page not found` instead of the greeting,
   because Express checks middleware and routes in registration order and the fallback was the
   first thing that matched. With the fallback back at the bottom, `/hello` and all `/api`
   routes are reached first and only unmatched requests fall through to the 404 handler.
2. **Middleware.** After removing `next()` from `requestLogger`, the server still printed
   `[timestamp] GET /hello`, but the request never reached the route: `curl --max-time 2` timed
   out with 0 bytes received (the browser would keep waiting until it timed out). Calling
   `next()` is what hands control to the next middleware or route.
3. **Status codes.** `POST /api/subscribe` creates a new subscription, so `201 Created` says more
   than a generic `200 OK` and lets clients check for success precisely. A missing page is
   `404 Not Found` because the requested resource does not exist; returning `200` with an error
   body would tell clients, proxies and caches that the request succeeded.
4. **Configuration.** Reading `PORT` from `process.env.PORT` with a `3000` fallback lets a hosting
   platform or a test run choose a free port without editing code. I used it myself to run this
   server on port 4108 while another project was already using 3000.
5. **Dependencies.** `node_modules/` is large, platform-specific and reproducible, so it is
   ignored by Git; `package.json` lists `express` and `package-lock.json` pins the exact versions.
   After cloning, a teammate runs `npm install` (which reads the lock file) and then `npm start`.
6. **Same origin.** If the page were opened as a `file://` URL, the relative fetch
   `/api/courses` would resolve to `file:///api/courses` (not to the HTTP server) and fail. A
   page and its API must share a scheme, host and port to use relative URLs freely; the
   restriction that prevents a page from reading cross-origin responses without CORS headers is
   the **Same-Origin Policy**.

## Self-study notes

- **Node version and uptime.** From the official Node `process` documentation I used
  `process.version` for the running Node version and `process.uptime()` for the number of seconds
  the process has been running; `/api/status` returns them as `nodeVersion` and
  `uptimeSeconds` (rounded to whole seconds).
- **Plain-text content type.** For `/robots.txt` and `/hello` I used `res.type('text/plain')`
  before `.send(...)`. I confirmed with `curl --include` that the response contains
  `Content-Type: text/plain; charset=utf-8` instead of `text/html`.
- **Pretty-printing JSON in the page.** The browser script parses the response text with
  `JSON.parse` and prints `JSON.stringify(parsed, null, 2)`, so the `<pre>` shows indented JSON.
  If the body is not JSON, it displays the raw text.
- **Serving `public/` from any working directory.** I resolved the folder with
  `path.dirname(fileURLToPath(import.meta.url))` and passed that absolute path to
  `express.static`, so starting `node server.js` from another folder still serves the page.

## Challenges

1. **Middleware order and `next()`.** Placing the logger and counter before static files and
   routes makes the counter include every request (static files, API calls, redirects and 404s),
   and the logger always runs first. Forgetting `next()` blocks every request, which I proved in
   the experiment above.
2. **Express 5 fallback.** Express 5 does not accept `app.get('*', ...)`, so I used a final
   `app.use((req, res) => ...)` fallback and split `/api` paths (JSON `{ "error": "Not found" }`)
   from other paths (plain text).
3. **Correct content types and status codes.** Every route sends exactly one response; JSON
   routes use `res.json`, while `/hello` and `/robots.txt` set `text/plain` and `/old-page` uses
   `res.redirect(302, '/hello')`.
4. **Browser page without inline code.** Keeping CSS and JS in external files and using relative
   `fetch()` URLs meant the same page works on any port; the `try/catch/finally` block keeps the
   buttons usable if a request fails.

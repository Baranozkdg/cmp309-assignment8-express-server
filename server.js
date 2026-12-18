import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const OWNER_NAME = process.env.OWNER_NAME || 'Baran Ozakdag';

const COURSES = [
  { id: 1, title: 'Web Programming', credits: 4 },
  { id: 2, title: 'Database Management Systems', credits: 3 },
  { id: 3, title: 'Software Engineering', credits: 3 },
  { id: 4, title: 'Data Structures and Algorithms', credits: 4 },
];

let requestCount = 0;

function requestLogger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
}

function requestCounter(req, res, next) {
  requestCount += 1;
  next();
}

// Middleware order: logger first so every request is logged, then the counter so that
// every logged request is counted (static files, API calls and 404s included).
app.use(requestLogger);
app.use(requestCounter);

app.use(express.static(path.join(__dirname, 'public')));

app.get('/hello', (req, res) => {
  res.type('text/plain').send(`Hello from ${OWNER_NAME}'s server`);
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send('User-agent: *\nDisallow: /api\n');
});

app.get('/old-page', (req, res) => {
  res.redirect(302, '/hello');
});

app.get('/api/courses', (req, res) => {
  res.json(COURSES);
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    nodeVersion: process.version,
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.get('/api/headers', (req, res) => {
  res.json({
    'user-agent': req.get('User-Agent') ?? '',
    accept: req.get('Accept') ?? '',
  });
});

app.post('/api/subscribe', (req, res) => {
  res.status(201).json({ subscribed: true });
});

app.get('/api/admin', (req, res) => {
  res.status(403).json({ error: 'Forbidden' });
});

app.get('/api/stats', (req, res) => {
  res.json({ requestsServed: requestCount });
});

// 404 fallback registered after every real route. Express 5 does not accept app.get('*').
app.use((req, res) => {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.status(404).type('text/plain').send('Page not found');
});

app.listen(PORT, () => {
  console.log(`Study programme server is running at http://localhost:${PORT}`);
});

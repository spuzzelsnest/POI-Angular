import 'dotenv/config';

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

import router from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.SPORT) || 1944;
// The Angular production build (npm run build).
const clientDir = path.resolve(__dirname, '../../dist/ww2web/browser');

const app = express();

app.disable('x-powered-by');

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'"],
        // Angular and Angular Material add component styles at runtime.
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'img-src': [
          "'self'",
          'data:',
          'https://server.arcgisonline.com',
          'https://*.basemaps.cartocdn.com',
        ],
        'media-src': ["'self'"],
        'connect-src': ["'self'"],
        'upgrade-insecure-requests': null,
      },
    },
    // Lets the map load tiles and fonts from other origins.
    crossOriginEmbedderPolicy: false,
  }),
);

// Cross-origin access to the API is off unless CORS_ORIGIN lists the
// origins that may call it (comma separated), e.g. http://piras:8080.
const corsOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
if (corsOrigins.length > 0) {
  app.use('/api', cors({ origin: corsOrigins, methods: ['GET'] }));
}

app.use(router);

if (fs.existsSync(clientDir)) {
  app.use(express.static(clientDir));
  // Let the Angular router handle every other page.
  app.get(/^(?!\/api(\/|$)).*/, (req, res) => {
    res.sendFile(path.join(clientDir, 'index.html'));
  });
}

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Log the details, but never send them to the client.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`server running on port ${port}`);
});

import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const allowedHosts = [
  'localhost',
  '127.0.0.1',
  '*.onrender.com',
  ...(process.env['RENDER_EXTERNAL_HOSTNAME']
    ? [process.env['RENDER_EXTERNAL_HOSTNAME']]
    : []),
  ...(process.env['NG_ALLOWED_HOSTS']
    ? process.env['NG_ALLOWED_HOSTS'].split(',').map((h) => h.trim()).filter(Boolean)
    : []),
];

function resolveBackendOrigin(): string | null {
  const proxyOrigin = process.env['API_PROXY_ORIGIN']?.trim();
  if (proxyOrigin) {
    return (proxyOrigin.startsWith('http') ? proxyOrigin : `http://${proxyOrigin}`).replace(
      /\/$/,
      '',
    );
  }
  const internalUrl = process.env['API_INTERNAL_URL']?.trim();
  if (internalUrl) {
    return internalUrl.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
  }
  return null;
}

const app = express();
app.set('trust proxy', 1);

const angularApp = new AngularNodeAppEngine({
  allowedHosts,
  trustProxyHeaders: true,
});

const backendOrigin = resolveBackendOrigin();

/**
 * Same-origin /api reverse proxy for Render / Node SSR deployments where the
 * frontend and backend run as separate services. Preserves HttpOnly cookies,
 * headers, and status codes without cross-origin CORS/cookie friction.
 */
if (backendOrigin) {
  app.use('/api', async (req, res, next) => {
    try {
      const targetUrl = `${backendOrigin}${req.originalUrl}`;
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        const lower = key.toLowerCase();
        if (lower === 'host' || lower === 'connection' || lower === 'content-length') {
          continue;
        }
        if (Array.isArray(value)) {
          value.forEach((v) => headers.append(key, v));
        } else if (value !== undefined) {
          headers.set(key, value);
        }
      }

      const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());
      const bodyBuffer = hasBody
        ? await new Promise<Buffer>((resolve, reject) => {
            const chunks: Buffer[] = [];
            req.on('data', (chunk: Buffer) => chunks.push(chunk));
            req.on('end', () => resolve(Buffer.concat(chunks)));
            req.on('error', reject);
          })
        : undefined;

      const upstreamRes = await fetch(targetUrl, {
        method: req.method,
        headers,
        body: bodyBuffer ? new Uint8Array(bodyBuffer) : undefined,
        redirect: 'manual',
      });

      res.status(upstreamRes.status);
      upstreamRes.headers.forEach((val, key) => {
        const lower = key.toLowerCase();
        if (
          lower === 'transfer-encoding' ||
          lower === 'content-encoding' ||
          lower === 'content-length'
        ) {
          return;
        }
        if (lower === 'set-cookie') {
          res.append('set-cookie', val);
        } else {
          res.setHeader(key, val);
        }
      });

      const arrayBuffer = await upstreamRes.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (err) {
      next(err);
    }
  });
}

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = Number(process.env['PORT'] || 4000);
  app.listen(port, '0.0.0.0', (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://0.0.0.0:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);

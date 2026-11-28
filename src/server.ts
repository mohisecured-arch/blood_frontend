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

const HOP_BY_HOP_REQUEST_HEADERS = new Set([
  'host',
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailers',
  'transfer-encoding',
  'upgrade',
  'content-length',
  'accept-encoding',
  'x-forwarded-host',
  'x-forwarded-proto',
  'x-forwarded-port',
  'x-forwarded-for',
  'forwarded',
  'cf-connecting-ip',
  'cf-ray',
  'cf-visitor',
  'cf-ipcountry',
]);

let lastWarmupAt = 0;
function warmupBackend(): void {
  if (!backendOrigin) return;
  const now = Date.now();
  if (now - lastWarmupAt < 60_000) return;
  lastWarmupAt = now;
  void fetch(`${backendOrigin}/api/v1/health`, {
    method: 'GET',
    signal: AbortSignal.timeout(30_000),
  }).catch(() => undefined);
}

/**
 * Same-origin /api reverse proxy for Render / Node SSR deployments where the
 * frontend and backend run as separate services. Preserves HttpOnly cookies,
 * headers, and status codes without cross-origin CORS/cookie friction, and
 * retries transient 502/503/network cold-start responses.
 */
if (backendOrigin) {
  warmupBackend();

  app.use('/api', async (req, res) => {
    const targetUrl = `${backendOrigin}${req.originalUrl}`;
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      const lower = key.toLowerCase();
      if (HOP_BY_HOP_REQUEST_HEADERS.has(lower)) {
        continue;
      }
      if (Array.isArray(value)) {
        value.forEach((v) => headers.append(key, v));
      } else if (value !== undefined) {
        headers.set(key, value);
      }
    }
    headers.set('accept-encoding', 'gzip, deflate');

    const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());
    let bodyInit: BodyInit | undefined;
    if (hasBody) {
      const bodyBuffer = await new Promise<Buffer>((resolve, reject) => {
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', () => resolve(Buffer.concat(chunks)));
        req.on('error', reject);
      });
      bodyInit = new Uint8Array(bodyBuffer) as unknown as BodyInit;
    }

    const retryDelaysMs = [1200, 2800];
    let upstreamRes: Response | null = null;
    let lastError: unknown = null;

    for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
      try {
        upstreamRes = await fetch(targetUrl, {
          method: req.method,
          headers,
          body: bodyInit,
          redirect: 'manual',
          signal: AbortSignal.timeout(45_000),
        });

        const isTransientGatewayError =
          upstreamRes.status === 502 ||
          upstreamRes.status === 503 ||
          upstreamRes.status === 504;

        if (!isTransientGatewayError || attempt === retryDelaysMs.length) {
          break;
        }
      } catch (err) {
        lastError = err;
        if (attempt === retryDelaysMs.length) {
          break;
        }
      }

      await new Promise((r) => setTimeout(r, retryDelaysMs[attempt]));
    }

    if (!upstreamRes) {
      const isTimeout =
        lastError instanceof Error &&
        (lastError.name === 'TimeoutError' || lastError.name === 'AbortError');
      res.status(isTimeout ? 504 : 502).json({
        success: false,
        statusCode: isTimeout ? 504 : 502,
        message:
          'API server is waking up or temporarily unreachable. Please retry in a moment.',
      });
      return;
    }

    res.status(upstreamRes.status);
    upstreamRes.headers.forEach((val, key) => {
      const lower = key.toLowerCase();
      if (
        lower === 'transfer-encoding' ||
        lower === 'content-encoding' ||
        lower === 'content-length' ||
        lower === 'set-cookie'
      ) {
        return;
      }
      res.setHeader(key, val);
    });

    const getSetCookie = (
      upstreamRes.headers as Headers & { getSetCookie?: () => string[] }
    ).getSetCookie;
    const cookies =
      typeof getSetCookie === 'function'
        ? getSetCookie.call(upstreamRes.headers)
        : upstreamRes.headers.get('set-cookie')
          ? [upstreamRes.headers.get('set-cookie') as string]
          : [];
    for (const cookie of cookies) {
      res.append('set-cookie', cookie);
    }

    const arrayBuffer = await upstreamRes.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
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

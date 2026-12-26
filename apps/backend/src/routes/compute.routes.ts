import { Router, Request, Response } from 'express';

const PHYSICS_URL = process.env.PHYSICS_SERVICE_URL || 'http://localhost:4001';
const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
const TIMEOUT_MS = 15_000;

/** Forward the request to an internal service and relay status + JSON body. */
const forward = (base: string, path: string) => async (req: Request, res: Response) => {
  const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  const hasBody = req.method !== 'GET';
  try {
    const upstream = await fetch(`${base}${path}${qs}`, {
      method: req.method,
      headers: { 'Content-Type': 'application/json', 'x-request-id': String(req.headers['x-request-id'] ?? '') },
      body: hasBody ? JSON.stringify(req.body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = await upstream.json().catch(() => ({}));
    return res.status(upstream.status).json(body);
  } catch (err: any) {
    return res.status(502).json({ error: 'UPSTREAM_UNAVAILABLE', message: err?.name === 'TimeoutError' ? 'Upstream timed out.' : 'Upstream service unreachable.' });
  }
};

// Stateless compute endpoints: no user data is read or written, so they are open.
export const computeRoutes: Router = Router();
computeRoutes.post('/physics/habitat', forward(PHYSICS_URL, '/api/v1/physics/habitat'));
computeRoutes.get('/physics/destinations', forward(PHYSICS_URL, '/api/v1/physics/destinations'));
computeRoutes.post('/physics/synthesize', forward(PHYSICS_URL, '/api/v1/physics/synthesize'));
computeRoutes.post('/security/spoof-sim', forward(PHYSICS_URL, '/api/v1/security/spoof-sim'));
computeRoutes.post('/physics/optimize', forward(PHYSICS_URL, '/api/v1/physics/optimize'));
computeRoutes.post('/physics/compare-scenarios', forward(PHYSICS_URL, '/api/v1/physics/compare-scenarios'));
computeRoutes.post('/ai/advise', forward(AI_URL, '/api/v1/ai/advise'));
computeRoutes.post('/ai/compare-versions', forward(AI_URL, '/api/v1/ai/compare-versions'));
computeRoutes.post('/ai/report', forward(AI_URL, '/api/v1/ai/report'));
computeRoutes.get('/ai/rag/search', forward(AI_URL, '/api/v1/ai/rag/search'));
computeRoutes.get('/ai/plan-mission', forward(AI_URL, '/api/v1/ai/plan-mission'));

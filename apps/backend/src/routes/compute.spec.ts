import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';

// Point the proxy at a stub upstream before importing it.
const stub = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.url?.startsWith('/api/v1/physics/habitat')) return res.end(JSON.stringify({ ok: true }));
  res.statusCode = 422; res.end(JSON.stringify({ error: 'bad' }));
});

test('compute proxy relays success, upstream errors, and 502 when down', async () => {
  await new Promise<void>((r) => stub.listen(0, r));
  const port = (stub.address() as any).port;
  process.env.PHYSICS_SERVICE_URL = `http://127.0.0.1:${port}`;
  process.env.AI_SERVICE_URL = 'http://127.0.0.1:1';
  const { computeRoutes } = await import('./compute.routes.js');
  const app = express(); app.use(express.json()); app.use('/api/v1', computeRoutes);
  const srv = await new Promise<http.Server>((r) => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${(srv.address() as any).port}/api/v1`;
  const post = (p: string) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });

  assert.deepEqual(await (await post('/physics/habitat')).json(), { ok: true });
  assert.equal((await post('/physics/optimize')).status, 422);
  assert.equal((await post('/ai/advise')).status, 502);
  srv.close(); stub.close();
});

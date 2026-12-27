import { test, expect } from '@playwright/test';
test('health and seeded release contract', async ({ request }) => {
  const health = await request.get('/api/health');
  expect(health.ok()).toBeTruthy();
  expect(await health.json()).toEqual({ status: 'ok' });
  const response = await request.get('/api/releases');
  const releases = await response.json();
  expect(Array.isArray(releases)).toBeTruthy();
  expect(releases.length).toBeGreaterThan(0);
  for (const r of releases) {
    expect(r.id).toBeTruthy();
    expect(['Backlog', 'In progress', 'Ready', 'Released']).toContain(r.stage);
  }
});
test('create and update a release', async ({ request }) => {
  const created = await request.post('/api/releases', { data: { title: 'QA contract sample', stage: 'Backlog', priority: 'High' } });
  expect(created.status()).toBe(201);
  const item = await created.json();
  const updated = await request.patch('/api/releases/' + item.id, { data: { stage: 'Ready' } });
  expect(updated.status()).toBe(200);
  expect((await updated.json()).stage).toBe('Ready');
});
test('invalid payload and missing resource are rejected', async ({ request }) => {
  expect((await request.post('/api/releases', { data: { title: 'x', stage: 'Ready', priority: 'High' } })).status()).toBe(400);
  expect((await request.patch('/api/releases/not-found', { data: { stage: 'Ready' } })).status()).toBe(404);
  expect((await request.post('/api/deliveries', { data: { event: '<script>', failures: 0 } })).status()).toBe(400);
});
test('retry timeline matches the failure count', async ({ request }) => {
  const response = await request.post('/api/deliveries', { data: { event: 'invoice.paid', failures: 2 } });
  expect(response.status()).toBe(201);
  const item = await response.json();
  expect(item.attempts.map(a => a.status)).toEqual([503, 503, 200]);
  expect(item.attempts.map(a => a.delayMs)).toEqual([0, 1000, 2000]);
});

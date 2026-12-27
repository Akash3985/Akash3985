import { test, expect } from '@playwright/test';
test.describe('Meterline API contracts', () => {
  test('health and seeded overview expose consistent totals', async ({ request }) => {
    expect((await request.get('/api/health')).status()).toBe(200);
    const response = await request.get('/api/overview?month=2026-12');
    expect(response.ok()).toBeTruthy();
    const view = await response.json();
    expect(view.accounts).toHaveLength(6);
    expect(view.units).toBe(view.accounts.reduce((sum: number, a: {units:number}) => sum + a.units, 0));
    expect(view.revenue).toBe(view.accounts.reduce((sum: number, a: {total:number}) => sum + a.total, 0));
    expect(view.daily.reduce((sum: number, d: {units:number}) => sum + d.units, 0)).toBe(view.units);
    const north = view.accounts.find((a: {id:string}) => a.id === 'northstar');
    expect(north.total).toBe(49000 + (18420 - 10000) * 3);
  });
  test('rejects invalid months and malformed usage', async ({ request }) => {
    expect((await request.get('/api/overview?month=2026-13')).status()).toBe(400);
    const valid = { key: 'invalid-case', account: 'northstar', units: 1, date: '2027-01-01' };
    for (const patch of [{units: 0}, {units: 1.5}, {date: '2027-02-30'}, {key: ''}]) {
      expect((await request.post('/api/usage', {data: {...valid, ...patch}})).status()).toBe(400);
    }
    expect((await request.post('/api/usage', {data: {...valid, account: 'missing'}})).status()).toBe(404);
  });
  test('replays identical events and rejects conflicting keys', async ({ request }) => {
    const event = { key: 'replay-contract', account: 'northstar', units: 50, date: '2027-01-02' };
    expect((await request.post('/api/usage', {data: event})).status()).toBe(201);
    const replay = await request.post('/api/usage', {data: event});
    expect(replay.status()).toBe(200);
    expect((await replay.json()).replayed).toBe(true);
    expect((await request.post('/api/usage', {data: {...event, units: 51}})).status()).toBe(409);
    const view = await (await request.get('/api/overview?month=2027-01')).json();
    expect(view.accounts.find((a: {id:string}) => a.id === 'northstar').units).toBe(50);
  });
  test('creates one draft per account and period and records audit', async ({ request }) => {
    const input = { account: 'vertex', month: '2026-10' };
    const response = await request.post('/api/invoices', {data: input});
    expect(response.status()).toBe(201);
    expect((await response.json()).status).toBe('Draft');
    expect((await request.post('/api/invoices', {data: input})).status()).toBe(409);
    const audit = await (await request.get('/api/audit')).json();
    expect(audit.some((a: {action:string;detail:string}) => a.action === 'Draft invoice created' && a.detail.includes('Vertex'))).toBe(true);
  });
});

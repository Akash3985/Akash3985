import { randomUUID } from 'node:crypto';

export const stages = ['Backlog', 'In progress', 'Ready', 'Released'];
export const priorities = ['Low', 'Medium', 'High'];
export function validateRelease(input) {
  if (!input || typeof input !== 'object') throw new Error('A release object is required.');
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  if (title.length < 3 || title.length > 90) throw new Error('Title must be 3–90 characters.');
  if (!stages.includes(input.stage)) throw new Error('Invalid stage.');
  if (!priorities.includes(input.priority)) throw new Error('Invalid priority.');
  return { title, stage: input.stage, priority: input.priority };
}
export function createRelease(input) {
  return { id: randomUUID(), ...validateRelease(input), createdAt: new Date().toISOString() };
}
export function simulateDelivery(input) {
  const event = typeof input?.event === 'string' ? input.event.trim() : '';
  if (!/^[a-z][a-z0-9_.-]{2,59}$/.test(event)) throw new Error('Use a 3–60 character event name, such as order.created.');
  const failures = Number(input.failures ?? 0);
  if (!Number.isInteger(failures) || failures < 0 || failures > 4) throw new Error('Failures must be between 0 and 4.');
  const attempts = [];
  for (let i = 0; i <= failures; i++) {
    attempts.push({ attempt: i + 1, status: i < failures ? 503 : 200, delayMs: i === 0 ? 0 : 1000 * 2 ** (i - 1) });
  }
  return { id: randomUUID(), event, outcome: 'Delivered', attempts, createdAt: new Date().toISOString() };
}
export function seedReleases() {
  return [
    ['Billing reconciliation', 'Ready', 'High'],
    ['Workspace permissions', 'In progress', 'High'],
    ['Usage export', 'In progress', 'Medium'],
    ['Account settings', 'Backlog', 'Low'],
    ['Webhook retry policy', 'Ready', 'Medium'],
    ['Dashboard filters', 'Released', 'Low']
  ].map(([title, stage, priority]) => createRelease({ title, stage, priority }));
}

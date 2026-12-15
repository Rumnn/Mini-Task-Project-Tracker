const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID, randomBytes } = require('node:crypto');
require('dotenv/config');
const { PrismaClient } = require('@prisma/client');

test('HTTP lifecycle: register, login, project permissions and task creation', async (t) => {
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  const { createApp } = require('../dist/app');
  const app = await createApp();
  const db = new PrismaClient();
  const suffix = randomUUID();
  const email = suffix + '@example.test';
  const password = randomBytes(20).toString('hex');
  const adminEmail = 'admin-' + email;
  let projectId;
  t.after(async () => {
    try {
      if (projectId) {
        await db.task.deleteMany({ where: { projectId } });
        await db.project.deleteMany({ where: { id: projectId } });
      }
      await db.user.deleteMany({ where: { email: { in: [email, adminEmail] } } });
    } finally {
      await app.close();
      await db.$disconnect();
    }
  });
  await app.listen(0, '127.0.0.1');
  const base = await app.getUrl();
  async function request(method, path, status, body, token) {
    const response = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token && { authorization: 'Bearer ' + token }) },
      body: body && JSON.stringify(body),
    });
    assert.equal(response.status, status, method + ' ' + path);
    if (status !== 204) return response.json();
  }
  const input = { email, password, fullName: 'Test member' };
  await request('GET', '/users', 401);
  await request('POST', '/auth/register', 400, { ...input, role: 'ADMIN' });
  const member = (await request('POST', '/auth/register', 201, input)).access_token;
  assert.ok(member);
  await request('POST', '/auth/register', 409, input);
  await request('POST', '/auth/login', 401, { email, password: password + 'x' });
  assert.ok((await request('POST', '/auth/login', 200, { email, password })).access_token);
  const users = await request('GET', '/users', 200, undefined, member);
  assert.ok(users.every(user => !('password' in user)));
  const assigneeId = users.find(user => user.email === email).id;
  const project = { name: 'Test ' + suffix, description: 'Integration test' };
  await request('POST', '/projects', 403, project, member);
  const { hash } = require('bcryptjs');
  await db.user.create({ data: { email: adminEmail, fullName: 'Test admin', role: 'ADMIN', password: await hash(password, 12) } });
  const admin = (await request('POST', '/auth/login', 200, { email: adminEmail, password })).access_token;
  projectId = (await request('POST', '/projects', 201, project, admin)).id;
  const task = { projectId, title: 'Review fixture', description: 'Task test', assigneeId, deadline: new Date(Date.now() + 3600000).toISOString() };
  await request('POST', '/tasks', 400, { ...task, priority: 'INVALID' }, admin);
  await request('POST', '/tasks', 403, task, member);
  const created = await request('POST', '/tasks', 201, task, admin);
  assert.equal(created.status, 'TODO');
  const stats = await request('GET', '/dashboard/stats', 200, undefined, member);
  assert.ok(stats.upcomingTasks.some(row => row.id === created.id));
  await request('PATCH', '/tasks/' + created.id, 403, { title: 'Rename' }, member);
  await request('PATCH', '/tasks/' + created.id, 200, { status: 'DONE' }, member);
  const filtered = await request('GET', '/projects/' + projectId + '/tasks?status=DONE&priority=MEDIUM&search=review&assigneeId=' + assigneeId, 200, undefined, member);
  assert.deepEqual(filtered.map(row => row.id), [created.id]);
  await request('DELETE', '/projects/' + projectId, 409, undefined, admin);
  await request('DELETE', '/tasks/' + created.id, 204, undefined, admin);
  await request('DELETE', '/projects/' + projectId, 204, undefined, admin);
  const spec = await request('GET', '/api/docs-json', 200);
  assert.ok(spec.paths['/auth/register'] && spec.paths['/tasks']);
});

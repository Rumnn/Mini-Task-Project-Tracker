const { test } = require('node:test');
const assert = require('node:assert/strict');
const { compare } = require('bcryptjs');
require('reflect-metadata');
const { AuthService } = require('../dist/auth/auth.module');

test('registration hashes the password and always stores a member', async () => {
  let stored;
  const db = { user: { create: async ({ data }) => { stored = data; return { id: 'user-id' }; } } };
  const service = new AuthService(db, { signAsync: async ({ sub }) => 'token-for-' + sub });
  const password = 'example-password';
  const result = await service.register({ email: 'new@example.test', fullName: ' New Member ', password });
  assert.equal(stored.role, 'MEMBER');
  assert.equal(stored.fullName, 'New Member');
  assert.ok(await compare(password, stored.password));
  assert.deepEqual(result, { access_token: 'token-for-user-id' });
  await assert.rejects(service.register({ email: 'new@example.test', fullName: 'Name', password: '界'.repeat(25) }),
    error => error.getStatus() === 400);
});

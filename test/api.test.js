import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { createApp } from '../server/app.js';
import { connect } from '../server/db.js';

let base, server, close, dir;

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'ielts-test-'));
  close = await connect({ dataDir: dir });
  server = createApp({ secret: 'test-secret', limit: 1000 }).listen(0, '127.0.0.1');
  await new Promise(ok => server.once('listening', ok));
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  server.closeAllConnections(); server.close();
  await mongoose.connection.dropDatabase();
  await close();
  await rm(dir, { recursive: true, force: true, maxRetries: 5 });
});

const call = (url, { method = 'GET', body, cookie, type = 'application/json' } = {}) => fetch(base + url, {
  method, redirect: 'manual',
  headers: { ...(body !== undefined && { 'content-type': type }), ...(cookie && { cookie }) },
  body: body === undefined ? undefined : JSON.stringify(body)
});
const register = async (email, password = 'matkhau123') => {
  const res = await call('/api/auth/register', { method: 'POST', body: { email, password } });
  return { res, cookie: res.headers.get('set-cookie')?.split(';')[0] };
};

test('tạo tài khoản, đăng nhập và đăng xuất', async () => {
  const { res, cookie } = await register('a@example.com');
  assert.equal(res.status, 201);
  assert.match(res.headers.get('set-cookie'), /HttpOnly.*SameSite=Lax/);
  assert.equal((await (await call('/api/auth/me', { cookie })).json()).user.email, 'a@example.com');
  assert.equal((await register('A@Example.com')).res.status, 409);
  const login = (email, password) => call('/api/auth/login', { method: 'POST', body: { email, password } });
  assert.equal((await login('a@example.com', 'matkhau123')).status, 200);
  assert.equal((await login('a@example.com', 'sai-mat-khau1')).status, 401);
  assert.equal((await login({ $ne: null }, 'matkhau123')).status, 401);
  assert.match((await call('/api/auth/logout', { method: 'POST', cookie })).headers.get('set-cookie'), /session=;/);
  const stored = await mongoose.connection.collection('users').findOne({ email: 'a@example.com' });
  assert.match(stored.passwordHash, /^\$2[aby]\$12\$/);
});

test('từ chối mật khẩu yếu, email sai và yêu cầu không phải JSON', async () => {
  assert.equal((await register('b@example.com', 'ngan1')).res.status, 400);
  assert.equal((await register('b@example.com', 'khongcoso')).res.status, 400);
  assert.equal((await register('khong-phai-email')).res.status, 400);
  assert.equal((await call('/api/auth/login', { method: 'POST', body: {}, type: 'text/plain' })).status, 415);
});

test('tiến độ: phải đăng nhập, mỗi người một bản, không nhận API key', async () => {
  assert.equal((await call('/api/progress')).status, 401);
  assert.equal((await call('/api/progress', { cookie: 'session=gia-mao' })).status, 401);
  const one = (await register('c@example.com')).cookie, two = (await register('d@example.com')).cookie;
  const put = data => call('/api/progress', { method: 'PUT', cookie: one, body: { data } });
  const get = async cookie => (await (await call('/api/progress', { cookie })).json()).data;
  const data = { 'ielts.draft': '{"e":"hello"}', 'ielts-done': '{}' };
  assert.equal(await get(one), null);
  assert.equal((await put(data)).status, 204);
  assert.deepEqual(await get(one), data);
  assert.equal(await get(two), null);
  assert.equal((await put({ 'ielts-api-key': 'sk-ant-x' })).status, 400);
  assert.equal((await put({ other: 'x' })).status, 400);
  assert.equal((await put({ 'ielts.a': 5 })).status, 400);
  assert.equal((await put({ 'ielts.big': 'x'.repeat(1_100_000) })).status, 413);
});

test('bài học chỉ mở cho người đã đăng nhập', async () => {
  for (const url of ['/writing.html', '/speaking.html', '/lessons/js/writing.js', '/lessons/writing.html']) {
    const res = await call(url);
    assert.equal(res.status, 302, url);
    assert.equal(res.headers.get('location'), '/');
  }
  const { cookie } = await register('e@example.com');
  const page = await call('/writing.html', { cookie });
  assert.equal(page.status, 200);
  assert.equal(page.headers.get('cache-control'), 'no-store');
  assert.match(page.headers.get('content-security-policy'), /script-src 'self'/);
  assert.equal((await call('/lessons/js/sync.js', { cookie })).status, 200);
});

test('giới hạn số lần thử đăng nhập', async () => {
  const strict = createApp({ secret: 'test-secret', limit: 2 }).listen(0, '127.0.0.1');
  await new Promise(ok => strict.once('listening', ok));
  const url = `http://127.0.0.1:${strict.address().port}/api/auth/login`;
  const codes = [];
  for (let i = 0; i < 3; i++)
    codes.push((await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"email":"x@y.zz","password":"abcd1234"}' })).status);
  assert.deepEqual(codes, [401, 401, 429]);
  strict.closeAllConnections(); strict.close();
});

import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { connect } from './db.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const envFile = path.join(here, '..', '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const production = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 5500;
const data = path.join(here, '.data');

/* Khoá ký phiên đăng nhập: trên máy chủ phải đặt JWT_SECRET; trên máy thì tự sinh một lần rồi giữ lại. */
function secret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (production) throw new Error('Thiếu biến môi trường JWT_SECRET.');
  const file = path.join(data, 'secret');
  mkdirSync(data, { recursive: true });
  if (!existsSync(file)) writeFileSync(file, randomBytes(32).toString('hex'), { mode: 0o600 });
  return readFileSync(file, 'utf8');
}

const key = secret();
const close = await connect({ uri: process.env.MONGODB_URI, dataDir: path.join(data, 'db'), production });
const server = createApp({ secret: key, production }).listen(port, production ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`IELTS Study đang chạy tại http://localhost:${port}/`);
});

for (const signal of ['SIGINT', 'SIGTERM'])
  process.once(signal, () => server.close(async () => { await close(); process.exit(0); }));

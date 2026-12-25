import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAuth } from './auth.js';
import { createProgress } from './progress.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'client', 'dist');
const lessons = path.join(root, 'lessons');

export function createApp({ secret, production = false, limit }) {
  const app = express();
  app.disable('x-powered-by');
  if (production) app.set('trust proxy', 1);

  app.use(helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"], scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ['https://fonts.gstatic.com'], imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'", 'https://api.anthropic.com'],
        objectSrc: ["'none'"], baseUri: ["'none'"], formAction: ["'self'"], frameAncestors: ["'none'"]
      }
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xFrameOptions: { action: 'deny' },
    strictTransportSecurity: production ? { maxAge: 31536000 } : false
  }));
  app.use((req, res, next) => { res.set('Permissions-Policy', 'microphone=(self), camera=(), geolocation=(), payment=()'); next(); });
  app.use(cookieParser());

  const auth = createAuth({ secret, production, limit });
  const api = express.Router();
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    /* trang web khác không gửi được JSON kèm cookie nếu máy chủ không cho phép: chặn giả mạo yêu cầu (CSRF) */
    if (!['GET', 'HEAD'].includes(req.method) && !req.is('application/json') && req.path !== '/auth/logout')
      return res.status(415).json({ error: 'Chỉ nhận JSON.' });
    next();
  });
  api.use(express.json({ limit: '1.5mb' }));
  api.use('/auth', auth.router);
  api.use('/progress', createProgress(auth.requireUser));
  api.use((req, res) => res.status(404).json({ error: 'Không có địa chỉ này.' }));
  app.use('/api', api);

  /* Bài học chỉ gửi cho người đã đăng nhập */
  const guard = (req, res, next) => {
    if (!auth.userOf(req)) return res.redirect('/');
    res.set('Cache-Control', 'no-store');
    next();
  };
  for (const page of ['writing', 'speaking'])
    app.get(`/${page}.html`, guard, (req, res) => res.sendFile(path.join(lessons, `${page}.html`), { cacheControl: false }));
  app.use('/lessons', guard, express.static(lessons, { cacheControl: false, index: false }));

  app.use(express.static(dist));

  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Máy chủ đang gặp lỗi.' : 'Yêu cầu không hợp lệ.' });
  });
  return app;
}

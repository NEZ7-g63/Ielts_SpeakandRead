import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { User } from './models.js';

const COOKIE = 'session';
const WEEK = 7 * 24 * 60 * 60 * 1000;

export function createAuth({ secret, production, limit = 20 }) {
  const cookie = { httpOnly: true, sameSite: 'lax', secure: production, path: '/' };

  const userOf = req => {
    try {
      const p = jwt.verify(req.cookies[COOKIE] || '', secret, { algorithms: ['HS256'] });
      return { id: p.sub, email: p.email };
    } catch { return null; }
  };
  const requireUser = (req, res, next) => {
    req.user = userOf(req);
    if (!req.user) return res.status(401).json({ error: 'Bạn chưa đăng nhập.' });
    next();
  };
  const start = (res, user, status = 200) => {
    const token = jwt.sign({ email: user.email }, secret, { algorithm: 'HS256', subject: String(user._id), expiresIn: '7d' });
    res.cookie(COOKIE, token, { ...cookie, maxAge: WEEK }).status(status).json({ user: { id: String(user._id), email: user.email } });
  };

  /* chỉ nhận chuỗi, để không ai nhét được toán tử truy vấn của MongoDB vào */
  const read = body => {
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    return { email, password, emailOk: email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) };
  };

  const tries = rateLimit({
    windowMs: 15 * 60 * 1000, limit, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Thử quá nhiều lần. Đợi 15 phút rồi thử lại.' }
  });
  const dummy = bcrypt.hashSync('khong-phai-mat-khau', 12);
  const router = Router();

  router.post('/register', tries, async (req, res) => {
    const { email, password, emailOk } = read(req.body);
    if (!emailOk) return res.status(400).json({ error: 'Email chưa đúng.' });
    if (password.length < 8 || !/[a-z]/i.test(password) || !/\d/.test(password) || Buffer.byteLength(password) > 72)
      return res.status(400).json({ error: 'Mật khẩu mới cần 8 đến 72 ký tự, gồm cả chữ và số.' });
    try {
      start(res, await User.create({ email, passwordHash: await bcrypt.hash(password, 12) }), 201);
    } catch (e) {
      if (e.code !== 11000) throw e;
      res.status(409).json({ error: 'Email này đã có tài khoản, hãy bấm Đăng nhập.' });
    }
  });

  router.post('/login', tries, async (req, res) => {
    const { email, password } = read(req.body);
    const user = await User.findOne({ email });
    /* vẫn so với một hash giả để thời gian trả lời không lộ email nào đã đăng ký */
    const ok = await bcrypt.compare(password, user?.passwordHash || dummy);
    if (!user || !ok) return res.status(401).json({ error: 'Email hoặc mật khẩu chưa đúng.' });
    start(res, user);
  });

  router.post('/logout', (req, res) => { res.clearCookie(COOKIE, cookie).status(204).end(); });
  router.get('/me', (req, res) => { res.json({ user: userOf(req) }); });

  return { router, requireUser, userOf };
}

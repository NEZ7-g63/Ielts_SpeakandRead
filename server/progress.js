import { Router } from 'express';
import { Progress } from './models.js';

const MAX = 1_000_000;

/* Chỉ nhận dữ liệu học của trang (khoá ielts…, giá trị là chuỗi); API key của Claude không bao giờ được lưu. */
function valid(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  return Object.entries(data).every(([k, v]) => /^ielts[.-][\w.-]{1,60}$/.test(k) && k !== 'ielts-api-key' && typeof v === 'string');
}

export function createProgress(requireUser) {
  const router = Router();
  router.use(requireUser);

  router.get('/', async (req, res) => {
    const row = await Progress.findOne({ user: req.user.id });
    res.json({ data: row ? JSON.parse(row.data) : null });
  });

  router.put('/', async (req, res) => {
    const data = req.body?.data;
    if (!valid(data)) return res.status(400).json({ error: 'Dữ liệu tiến độ không hợp lệ.' });
    const text = JSON.stringify(data);
    if (Buffer.byteLength(text) > MAX) return res.status(413).json({ error: 'Dữ liệu tiến độ quá lớn.' });
    await Progress.updateOne({ user: req.user.id }, { data: text }, { upsert: true });
    res.status(204).end();
  });

  return router;
}

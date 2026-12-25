export async function api(path, body) {
  let res;
  try {
    res = await fetch('/api' + path, body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new Error('Không nối được tới máy chủ. Kiểm tra mạng rồi thử lại.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Máy chủ đang gặp lỗi.');
  return data;
}

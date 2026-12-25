/* Đồng bộ tiến độ học (localStorage) với máy chủ, và nút Đăng xuất. */
(() => {
  /* API key của Claude không bao giờ được gửi lên máy chủ */
  const LOCAL_ONLY = ['ielts-api-key', 'ielts.owner', 'ielts.base'];
  const synced = k => /^ielts[.-]/.test(k) && !LOCAL_ONLY.includes(k);
  const snapshot = () => Object.fromEntries(Object.keys(localStorage).filter(synced).map(k => [k, localStorage.getItem(k)]));
  const same = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => a[x] === b[x]) };
  const apply = data => {
    Object.keys(snapshot()).forEach(k => { if (!(k in data)) localStorage.removeItem(k) });
    Object.entries(data).forEach(([k, v]) => { if (synced(k) && typeof v === 'string') localStorage.setItem(k, v) });
  };
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } };

  async function api(path, method = 'GET', body) {
    const res = await fetch('/api' + path, {
      method,
      headers: body ? { 'content-type': 'application/json' } : {},
      body: body && JSON.stringify(body)
    });
    if (res.status === 401) { location.replace('/'); throw new Error('Phiên đăng nhập đã hết') }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.status === 204 ? null : res.json();
  }

  let user = null, running = null;

  /* Gộp theo từng mục: mục nào đổi trên máy này từ lần đồng bộ trước thì giữ, còn lại lấy trên máy chủ. */
  async function syncOnce() {
    const cloud = (await api('/progress')).data;
    const local = snapshot(), owner = localStorage.getItem('ielts.owner');
    /* tài khoản demo cũ cùng email trên trình duyệt này được tính là của chính người đó */
    const demoId = 'local:' + user.email;
    const other = owner && owner !== user.id && owner !== demoId;
    let next;
    if (!cloud) next = other ? read('local-demo.data.' + demoId)?.data || {} : { ...read('local-demo.data.' + demoId)?.data, ...local };
    else if (owner !== user.id) next = cloud;
    else {
      const old = read('ielts.base') || {};
      next = {};
      new Set([...Object.keys(local), ...Object.keys(cloud)]).forEach(k => {
        const v = local[k] !== old[k] ? local[k] : cloud[k];
        if (v !== undefined) next[k] = v;
      });
    }
    if (!cloud || !same(next, cloud)) await api('/progress', 'PUT', { data: next });
    const changed = !same(next, local);
    if (changed) apply(next);
    localStorage.setItem('ielts.owner', user.id);
    localStorage.setItem('ielts.base', JSON.stringify(next));
    return { changed, switched: owner !== user.id };
  }
  const sync = () => running || (running = syncOnce().finally(() => { running = null }));

  function addAccountButton() {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tbtn acct'; b.title = user.email;
    b.textContent = 'Đăng xuất';
    b.onclick = async () => {
      b.disabled = true;
      try { await sync() } catch (e) {
        if (!b.dataset.sure) { b.dataset.sure = '1'; b.disabled = false; b.textContent = 'Chưa đồng bộ được. Bấm lần nữa để vẫn đăng xuất'; return }
      }
      try { await api('/auth/logout', 'POST') } catch (e) { b.disabled = false; b.textContent = 'Chưa đăng xuất được, thử lại'; return }
      user = null;
      apply({});
      ['ielts.owner', 'ielts.base', 'ielts-api-key'].forEach(k => localStorage.removeItem(k));
      sessionStorage.removeItem('ielts-api-key');
      location.replace('/');
    };
    document.querySelector('body > .top').append(b);
  }

  async function start() {
    user = (await api('/auth/me')).user;
    if (!user) return location.replace('/');
    addAccountButton();
    setInterval(() => { if (user && !same(snapshot(), read('ielts.base') || {})) sync().catch(() => {}) }, 3000);
    const r = await sync();
    /* tải lại để trang đọc dữ liệu mới; thiết bị mới thì mở đúng trang đang học dở */
    if (r.changed) r.switched ? location.replace(location.pathname) : location.reload();
  }
  document.addEventListener('visibilitychange', () => {
    if (user && document.visibilityState === 'visible') sync().then(r => { if (r.changed) location.reload() }).catch(() => {});
  });
  start().catch(() => {});
})();

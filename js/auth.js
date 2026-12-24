/* Đăng ký / đăng nhập (Supabase, hoặc chế độ thử trên máy) và đồng bộ tiến độ học giữa các thiết bị. */
(() => {
  const cfg = window.IELTS_CONFIG || {};

  /* API key của Claude không bao giờ được gửi lên máy chủ */
  const LOCAL_ONLY = ['ielts-api-key', 'ielts.owner', 'ielts.base'];
  const synced = k => /^ielts[.-]/.test(k) && !LOCAL_ONLY.includes(k);
  const snapshot = () => Object.fromEntries(Object.keys(localStorage).filter(synced).map(k => [k, localStorage.getItem(k)]));
  const same = (a, b) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => a[x] === b[x]) };
  const apply = data => {
    Object.keys(snapshot()).forEach(k => { if (!(k in data)) localStorage.removeItem(k) });
    Object.entries(data).forEach(([k, v]) => { if (synced(k) && typeof v === 'string') localStorage.setItem(k, v) });
  };
  const base = () => { try { return JSON.parse(localStorage.getItem('ielts.base')) || {} } catch (e) { return {} } };

  /* ---- trang giới thiệu + đăng nhập (chưa đăng nhập thì chỉ thấy trang này) ---- */
  const gate = document.createElement('div');
  gate.className = 'gate';
  gate.innerHTML = `<header class="top"><span class="brand">IELTS Study</span><span class="sp"></span><button type="button" class="tbtn hot" id="authGo">Đăng nhập</button></header>
<div class="intro"><section><h1>Luyện IELTS Writing và Speaking</h1>
<p>Học cấu trúc bài, xem bài mẫu, luyện từ vựng và thi thử. Tiến độ được lưu theo tài khoản của bạn.</p>
<h3>Writing</h3><p>Task 1 (Academic và General Training), các dạng Task 2, từ vựng band B2, tự kiểm tra và chấm bài bằng AI.</p>
<h3>Speaking</h3><p>Câu hỏi và câu trả lời mẫu cho Part 1, 2, 3 theo chủ đề, luyện nói và thi thử.</p></section>
<form><h2>Đăng nhập</h2><p class="note" id="authMsg" role="status">Đang kiểm tra tài khoản…</p>
<div id="authFields" hidden><label for="authEmail">Email</label><input id="authEmail" type="email" autocomplete="email" required>
<label for="authPass">Mật khẩu (tài khoản mới: ít nhất 8 ký tự, có chữ và số)</label><input id="authPass" type="password" autocomplete="current-password" minlength="6" required>
<div class="row"><button type="submit" class="btn red">Đăng nhập</button><button type="button" class="btn" id="authUp">Tạo tài khoản</button></div></div>
<p class="note" id="authLocal" hidden>Chế độ thử trên máy: tài khoản chỉ lưu trong trình duyệt này, chưa phải tài khoản thật.</p></form></div>`;
  document.body.append(gate);
  const lock = on => { gate.hidden = !on; document.documentElement.classList.toggle('locked', on) };
  lock(true);
  const $ = id => gate.querySelector('#' + id);
  const say = text => { $('authMsg').textContent = text };
  const showForm = text => { lock(true); $('authFields').hidden = false; say(text) };
  $('authGo').onclick = () => $('authEmail').focus();

  let db;
  if (cfg.supabaseUrl && cfg.supabaseKey) {
    if (!window.supabase) { say('Không tải được phần đăng nhập. Kiểm tra mạng rồi tải lại trang.'); return }
    db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
  } else if (['localhost', '127.0.0.1', ''].includes(location.hostname)) {
    db = window.localAccounts();
    $('authLocal').hidden = false;
  } else { say('Website chưa được cấu hình tài khoản nên chưa đăng nhập được.'); return }
  let user = null, running = null, timer = null;

  /* Gộp theo từng mục: mục nào đổi trên máy này từ lần đồng bộ trước thì giữ, còn lại lấy trên mạng. */
  async function syncOnce() {
    const { data: row, error } = await db.from('progress').select('data').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    const local = snapshot(), owner = localStorage.getItem('ielts.owner'), cloud = row ? row.data : null;
    const other = owner && owner !== user.id;
    let next;
    if (!cloud) next = other ? {} : local;
    else if (owner !== user.id) next = cloud;
    else {
      const old = base();
      next = {};
      new Set([...Object.keys(local), ...Object.keys(cloud)]).forEach(k => {
        const v = local[k] !== old[k] ? local[k] : cloud[k];
        if (v !== undefined) next[k] = v;
      });
    }
    if (!cloud || !same(next, cloud)) {
      const { error: e } = await db.from('progress').upsert({ user_id: user.id, data: next, updated_at: new Date().toISOString() });
      if (e) throw e;
    }
    const changed = !same(next, local);
    if (changed) apply(next);
    localStorage.setItem('ielts.owner', user.id);
    localStorage.setItem('ielts.base', JSON.stringify(next));
    return { changed, switched: owner !== user.id };
  }
  const sync = () => running || (running = syncOnce().finally(() => { running = null }));

  async function enter(u) {
    user = u;
    $('authFields').hidden = true; say('Đang tải tiến độ của bạn…');
    try {
      const r = await sync();
      /* tải lại để trang đọc dữ liệu mới; thiết bị mới thì mở đúng trang đang học dở */
      if (r.changed) { r.switched ? location.replace(location.pathname) : location.reload(); return }
    } catch (e) {
      if (localStorage.getItem('ielts.owner') !== u.id) { showForm('Không tải được tiến độ. Kiểm tra mạng rồi đăng nhập lại.'); return }
    }
    lock(false);
    addAccountButton();
    timer = timer || setInterval(() => { if (!same(snapshot(), base())) sync().catch(() => {}) }, 3000);
  }

  function addAccountButton() {
    if (document.querySelector('.acct')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tbtn acct'; b.title = user.email;
    b.textContent = 'Đăng xuất';
    b.onclick = async () => {
      b.disabled = true;
      try { await sync() } catch (e) {
        if (!b.dataset.sure) { b.dataset.sure = '1'; b.disabled = false; b.textContent = 'Chưa đồng bộ được. Bấm lần nữa để vẫn đăng xuất'; return }
      }
      clearInterval(timer);
      await db.auth.signOut();
      apply({});
      ['ielts.owner', 'ielts.base', 'ielts-api-key'].forEach(k => localStorage.removeItem(k));
      sessionStorage.removeItem('ielts-api-key');
      location.replace('index.html');
    };
    document.querySelector('body > .top').append(b);
  }

  const explain = e => /invalid login/i.test(e.message) ? 'Email hoặc mật khẩu chưa đúng.' : /already registered/i.test(e.message) ? 'Email này đã có tài khoản, hãy bấm Đăng nhập.' : 'Không thực hiện được: ' + e.message;
  async function submit(create) {
    if (!gate.querySelector('form').reportValidity()) return;
    const pass = $('authPass').value;
    if (create && !(pass.length >= 8 && /[a-z]/i.test(pass) && /\d/.test(pass))) { say('Mật khẩu mới cần ít nhất 8 ký tự, gồm cả chữ và số.'); return }
    say(create ? 'Đang tạo tài khoản…' : 'Đang đăng nhập…');
    const cred = { email: $('authEmail').value.trim(), password: $('authPass').value };
    const { data, error } = create ? await db.auth.signUp(cred) : await db.auth.signInWithPassword(cred);
    if (error) say(explain(error));
    else if (!data.session) say('Đã tạo tài khoản. Mở email để xác nhận, rồi quay lại đăng nhập.');
    else enter(data.session.user);
  }
  gate.querySelector('form').addEventListener('submit', e => { e.preventDefault(); submit(false) });
  $('authUp').onclick = () => submit(true);
  document.addEventListener('visibilitychange', () => {
    if (user && document.visibilityState === 'visible') sync().then(r => { if (r.changed) location.reload() }).catch(() => {});
  });

  const start = 'Đăng nhập hoặc tạo tài khoản để học.';
  db.auth.getSession().then(({ data }) => data.session ? enter(data.session.user) : showForm(start)).catch(() => showForm(start));
})();

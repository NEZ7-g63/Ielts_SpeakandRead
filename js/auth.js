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
  gate.innerHTML = `<div class="x-bar" aria-hidden="true"></div>
<header class="top"><span class="brand">IELTS Study</span><span class="x-sub">Writing &amp; Speaking</span><span class="sp"></span><button type="button" class="tbtn hot" id="authGo">Đăng nhập</button></header>
<div class="x-hero">
<div class="x-up"><p class="x-tag">Tài liệu tự học IELTS</p>
<h1>Học viết và nói <em>có phương pháp</em></h1>
<p class="x-lead">Nắm cấu trúc từng dạng bài, đối chiếu với bài mẫu có chú thích, mở rộng vốn từ học thuật và tự đánh giá theo đúng tiêu chí chấm thi.</p>
<p><button type="button" class="x-more">Xem mục lục ↓</button></p></div>
<form class="x-up"><h2>Đăng nhập</h2><p class="note" id="authMsg" role="status">Đang kiểm tra tài khoản…</p>
<div id="authFields" hidden><label for="authEmail">Email</label><input id="authEmail" type="email" autocomplete="email" required>
<label for="authPass">Mật khẩu</label><input id="authPass" type="password" autocomplete="current-password" minlength="6" required aria-describedby="authHint"><p class="note" id="authHint">Tài khoản mới: ít nhất 8 ký tự, có chữ và số.</p>
<div class="row"><button type="submit" class="btn pri">Đăng nhập</button><button type="button" class="btn" id="authUp">Tạo tài khoản</button></div></div>
<p class="note" id="authLocal" hidden>Bản demo: tài khoản chỉ lưu trong trình duyệt này, chưa phải tài khoản thật. Đừng dùng mật khẩu thật của bạn.</p></form></div>
<dl class="x-sec x-stats x-reveal"><div><dt>Chủ đề Speaking</dt><dd>12</dd></div><div><dt>Chủ đề từ vựng</dt><dd>15</dd></div><div><dt>Từ vựng B2</dt><dd>190</dd></div><div><dt>Phần thi nói</dt><dd>3</dd></div></dl>
<div class="x-sec x-features x-reveal"><h2>Mục lục</h2><ol class="x-toc">
<li><h3>Writing</h3><p>Academic Task 1, thư General Training và các dạng Task 2, kèm dàn ý và bài mẫu có chú thích.</p></li>
<li><h3>Speaking</h3><p>Câu trả lời mẫu cho Part 1, 2 và 3 theo chủ đề; luyện nói và xem từ nào máy chưa nhận ra.</p></li>
<li><h3>Từ vựng</h3><p>Thẻ ghi nhớ và bài điền từ, lưu lại những từ bạn đã thuộc.</p></li>
<li><h3>Tự đánh giá</h3><p>Đề ngẫu nhiên có tính giờ. Khi cài API key, AI ước lượng band theo từng tiêu chí.</p></li></ol></div>
<div class="x-sec x-reveal"><h2>Tiêu chí chấm thi</h2><table class="x-table"><thead><tr><th scope="col">Writing</th><th scope="col">Speaking</th></tr></thead><tbody>
<tr><td>Task Achievement / Task Response</td><td>Fluency and Coherence</td></tr>
<tr><td>Coherence and Cohesion</td><td>Pronunciation</td></tr>
<tr><td>Lexical Resource</td><td>Lexical Resource</td></tr>
<tr><td>Grammatical Range and Accuracy</td><td>Grammatical Range and Accuracy</td></tr></tbody></table>
<p class="x-caption">Mỗi kỹ năng được chấm theo bốn tiêu chí, trọng số bằng nhau.</p></div>
<div class="x-sec x-try x-reveal"><figure class="x-sample"><figcaption>Đoạn mở bài mẫu · Task 2</figcaption>
<p>It is <mark>often argued</mark> that university education should be free for all students. <mark>While</mark> this would widen access, I believe the cost ought to be <mark>shared</mark> between governments and graduates.</p>
<ol><li><b>often argued</b>: diễn đạt lại đề bài một cách khách quan.</li><li><b>While</b>: ghi nhận ý kiến đối lập.</li><li><b>shared</b>: nêu rõ lập trường của người viết.</li></ol></figure>
<div><h2>Thuật ngữ</h2><button type="button" class="x-flip" aria-label="Lật thẻ"><span class="x-in"><span class="x-face"><strong>sustainable</strong><small>adjective · bấm để xem nghĩa</small></span><span class="x-face x-back"><strong>bền vững</strong><small>sustainable development</small></span></span></button></div></div>
<footer class="x-foot x-reveal">Website này dùng để luyện tập IELTS cho Duy Anh</footer>`;
  document.body.append(gate);
  window.introEffects(gate);
  const lock = on => { gate.hidden = !on; document.documentElement.classList.toggle('locked', on) };
  lock(true);
  const $ = id => gate.querySelector('#' + id);
  const say = text => { $('authMsg').textContent = text };
  const showForm = text => { lock(true); $('authFields').hidden = false; say(text) };
  $('authGo').onclick = () => { scrollTo({ top: 0, behavior: 'smooth' }); $('authEmail').focus({ preventScroll: true }) };

  let db;
  if (cfg.supabaseUrl && cfg.supabaseKey) {
    if (!window.supabase) { say('Không tải được phần đăng nhập. Kiểm tra mạng rồi tải lại trang.'); return }
    db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
  } else {
    db = window.localAccounts();
    $('authLocal').hidden = false;
  }
  let user = null, running = null, timer = null;

  /* Gộp theo từng mục: mục nào đổi trên máy này từ lần đồng bộ trước thì giữ, còn lại lấy trên mạng. */
  async function syncOnce() {
    const { data: row, error } = await db.from('progress').select('data').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    const local = snapshot(), owner = localStorage.getItem('ielts.owner'), cloud = row ? row.data : null;
    /* tài khoản demo cùng email trên máy này được tính là của chính người đó, để tiến độ theo sang database */
    const demoId = 'local:' + (user.email || '').toLowerCase();
    const other = owner && owner !== user.id && owner !== demoId;
    let demo = {};
    try { demo = JSON.parse(localStorage.getItem('local-demo.data.' + demoId)).data || {} } catch (e) {}
    let next;
    if (!cloud) next = other ? demo : { ...demo, ...local };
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

/* Bản chạy trên máy (VS Code Live Server).
   Trên claude.ai, trang dùng sẵn micro, giọng đọc và AI của Claude.
   Ở máy bạn, file này thay thế bằng:
   - Nhận giọng nói: Web Speech API của Chrome/Edge
   - Đọc mẫu: giọng đọc có sẵn của trình duyệt
   - AI dịch và chấm điểm: Claude API, dùng API key của bạn (chỉ lưu trong trình duyệt này) */
if (!window.claude) {
  const KEY = 'ielts-api-key';
  const MODEL = 'claude-opus-5-5';
  const getKey = () => { try { return sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || '' } catch (e) { return '' } };
  const dropKey = () => { try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY) } catch (e) {} };

  /* ---- Ô nhập API key (giao diện nằm trong css/style.css) ---- */
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'btn keybtn';
  const dlg = document.createElement('div');
  dlg.className = 'keydlg'; dlg.hidden = true;
  dlg.innerHTML = `<div role="dialog" aria-label="API key"><h3>Cài API key cho AI</h3>
<p>Dịch và chấm điểm cần Claude API key (bắt đầu bằng <code>sk-ant-</code>). Tạo key ở console.anthropic.com → API Keys. Key chỉ nằm trong trình duyệt này và gửi thẳng tới Anthropic. Mặc định key bị xoá khi đóng tab.</p>
<label for="keyIn">API key</label><input id="keyIn" type="password" autocomplete="off" placeholder="sk-ant-...">
<label><input type="checkbox" id="keyKeep"> Ghi nhớ trên máy này (không bật nếu dùng máy chung)</label>
<div class="row"><button type="button" class="btn" id="keyDel">Xoá key</button><button type="button" class="btn" id="keyNo">Đóng</button><button type="button" class="btn red" id="keyOk">Lưu</button></div></div>`;
  const mount = () => {
    document.getElementById('side').append(btn);
    document.body.append(dlg);
    const sync = () => { btn.textContent = getKey() ? 'API key: đã cài' : 'Cài API key để dùng AI' };
    sync();
    btn.onclick = () => { dlg.hidden = false; const i = document.getElementById('keyIn'); i.value = getKey(); document.getElementById('keyKeep').checked = !!localStorage.getItem(KEY); i.focus() };
    document.getElementById('keyNo').onclick = () => { dlg.hidden = true };
    document.getElementById('keyOk').onclick = () => { dropKey(); try { (document.getElementById('keyKeep').checked ? localStorage : sessionStorage).setItem(KEY, document.getElementById('keyIn').value.trim()) } catch (e) {} dlg.hidden = true; sync() };
    document.getElementById('keyDel').onclick = () => { dropKey(); document.getElementById('keyIn').value = ''; sync() };
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  /* ---- AI: Claude API ---- */
  const sample = async (prompt, opts = {}) => {
    const key = getKey();
    if (!key) { btn.click(); throw { code: 'no_key', message: 'Chưa có API key' } }
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: opts.signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2026-10-21',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: opts.modelTier === 'quick' ? 'low' : 'medium' },
        messages: [{ role: 'user', content: prompt }]
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401) { btn.click(); throw { code: 'bad_key', message: 'API key không đúng' } }
      throw { code: res.status === 429 ? 'rate_limited' : 'api_error', message: data?.error?.message || 'HTTP ' + res.status };
    }
    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    if (opts.onText) opts.onText({ text, delta: text });
    return { text, truncated: data.stop_reason === 'max_tokens' };
  };

  /* ---- Nhận giọng nói ---- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let dictation = null;
  if (SR) {
    const cb = { p: [], f: [], s: [] };
    let rec = null, endWait = null;
    const emit = (k, v) => cb[k].forEach(fn => { try { fn(v) } catch (e) {} });
    dictation = {
      onPartial: fn => cb.p.push(fn),
      onFinal: fn => cb.f.push(fn),
      onState: fn => cb.s.push(fn),
      start() {
        return new Promise((ok, no) => {
          rec = new SR(); rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true;
          let started = false, reason = 'stopped';
          rec.onstart = () => { started = true; emit('s', { state: 'listening' }); ok() };
          rec.onresult = e => {
            let interim = '';
            for (let i = e.resultIndex; i < e.results.length; i++) {
              const r = e.results[i];
              if (r.isFinal) emit('f', { text: r[0].transcript.trim() }); else interim += r[0].transcript;
            }
            emit('p', { text: interim.trim() });
          };
          rec.onerror = e => {
            reason = e.error;
            if (!started) no({ code: e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'not_granted' : 'dismissed' });
          };
          rec.onend = () => { rec = null; emit('s', { state: 'idle', reason }); if (endWait) { endWait(); endWait = null } };
          try { rec.start() } catch (err) { no({ code: 'dismissed' }) }
        });
      },
      stop() { return new Promise(ok => { if (!rec) return ok(); endWait = ok; rec.stop() }) }
    };
  }

  /* ---- Đọc mẫu ---- */
  let tts = null;
  if ('speechSynthesis' in window) {
    const cb = [];
    const emit = v => cb.forEach(fn => { try { fn(v) } catch (e) {} });
    let stopped = false;
    const pickVoice = () => {
      const v = speechSynthesis.getVoices().filter(x => /^en[-_]/i.test(x.lang));
      return v.find(x => /Google US English|Samantha|Aria|Jenny/i.test(x.name)) || v.find(x => /en[-_]US/i.test(x.lang)) || v[0];
    };
    tts = {
      onState: fn => cb.push(fn),
      speak(text, opts = {}) {
        stopped = false;
        speechSynthesis.cancel();
        return new Promise((ok, no) => {
          const u = new SpeechSynthesisUtterance(String(text));
          u.lang = 'en-US'; const v = pickVoice(); if (v) u.voice = v;
          u.rate = opts.rate || 0.95;
          u.onstart = () => emit({ state: 'speaking' });
          u.onend = () => { emit({ state: 'idle', reason: stopped ? 'viewer_stopped' : 'completed' }); stopped ? no({ code: 'viewer_stopped' }) : ok() };
          u.onerror = () => { emit({ state: 'idle', reason: 'error' }); no({ code: 'error' }) };
          speechSynthesis.speak(u);
        });
      },
      stop() { stopped = true; speechSynthesis.cancel() }
    };
  }

  const caps = { sample, dictation, tts };
  window.claude = { use: async name => caps[name] || null };
}

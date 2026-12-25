import { useState } from 'react';
import { api } from './api.js';

const input = 'mb-3 w-full rounded-sm border border-rule bg-paper px-3 py-2.5 focus:outline-2 focus:outline-offset-1 focus:outline-accent';
const button = 'rounded-sm border px-4 py-2.5 font-semibold transition hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60';

export default function LoginForm({ checking, emailRef }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(path, form) {
    if (!form.reportValidity()) return;
    setBusy(true);
    setMessage(path === '/auth/register' ? 'Đang tạo tài khoản…' : 'Đang đăng nhập…');
    try {
      await api(path, { email, password });
      location.replace('/writing.html');
    } catch (e) {
      setMessage(e.message);
      setBusy(false);
    }
  }

  return (
    <form
      className="animate-rise rounded border border-t-4 border-rule border-t-deep bg-paper p-7 [animation-delay:.18s]"
      onSubmit={e => { e.preventDefault(); send('/auth/login', e.currentTarget); }}
    >
      <h2 className="mb-2 text-3xl font-semibold">Đăng nhập</h2>
      <p className="mb-4 text-mut" role="status">
        {checking ? 'Đang kiểm tra tài khoản…' : message || 'Đăng nhập hoặc tạo tài khoản để học.'}
      </p>
      <label htmlFor="email" className="mb-1 block text-sm font-semibold">Email</label>
      <input id="email" ref={emailRef} className={input} type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
      <label htmlFor="password" className="mb-1 block text-sm font-semibold">Mật khẩu</label>
      <input id="password" className={input} type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} aria-describedby="hint" />
      <p id="hint" className="mb-4 text-sm text-mut">Tài khoản mới: ít nhất 8 ký tự, có chữ và số.</p>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy || checking} className={`${button} border-deep bg-deep text-white`}>Đăng nhập</button>
        <button type="button" disabled={busy || checking} className={`${button} border-rule`} onClick={e => send('/auth/register', e.currentTarget.form)}>Tạo tài khoản</button>
      </div>
    </form>
  );
}

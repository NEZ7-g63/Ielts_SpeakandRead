/* Chế độ demo: dùng khi chưa cấu hình Supabase (cả trên máy lẫn khi đã deploy).
   Tài khoản và tiến độ chỉ nằm trong trình duyệt này, KHÔNG phải tài khoản thật. */
window.localAccounts = () => {
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const users = () => read('local-demo.users') || {};
  const hash = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const start = user => { write('local-demo.session', { user }); return { data: { session: { user } }, error: null } };
  const fail = message => ({ data: {}, error: { message } });
  return {
    auth: {
      async getSession() { return { data: { session: read('local-demo.session') } } },
      async signUp({ email, password }) {
        const all = users(), key = email.toLowerCase();
        if (all[key]) return fail('User already registered');
        all[key] = { id: 'local:' + key, pass: await hash(key + '\n' + password) };
        write('local-demo.users', all);
        return start({ id: all[key].id, email: key });
      },
      async signInWithPassword({ email, password }) {
        const key = email.toLowerCase(), u = users()[key];
        if (!u || u.pass !== await hash(key + '\n' + password)) return fail('Invalid login credentials');
        return start({ id: u.id, email: key });
      },
      async signOut() { localStorage.removeItem('local-demo.session') }
    },
    from: () => ({
      select: () => ({ eq: (_, id) => ({ async maybeSingle() { return { data: read('local-demo.data.' + id), error: null } } }) }),
      async upsert(row) { write('local-demo.data.' + row.user_id, { data: row.data }); return { error: null } }
    })
  };
};

/* Hiệu ứng của trang giới thiệu: hiện dần khi cuộn, số đếm tăng, thẻ lật, thanh cuộn. */
window.introEffects = gate => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = el => {
    const end = +el.dataset.count, t0 = performance.now();
    const step = t => { const p = Math.max(0, Math.min(1, (t - t0) / 1100)); el.textContent = Math.round(end * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step) };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    gate.classList.add('x-js');
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('x-in-view');
      if (!calm) e.target.querySelectorAll('[data-count]').forEach(count);
      seen.unobserve(e.target);
    }), { threshold: .15 });
    gate.querySelectorAll('.x-reveal').forEach(el => seen.observe(el));
  }
  const bar = gate.querySelector('.x-bar');
  addEventListener('scroll', () => { bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})` }, { passive: true });
  /* dùng scrollIntoView thay cho link #…, vì #… là địa chỉ của các mục bài học */
  gate.querySelector('.x-more').onclick = () => gate.querySelector('.x-features').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  const flip = gate.querySelector('.x-flip');
  flip.onclick = () => flip.classList.toggle('x-on');
};

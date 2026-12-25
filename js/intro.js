/* Hiệu ứng của trang giới thiệu: hiện dần khi cuộn, thẻ lật, thanh tiến độ cuộn. */
window.introEffects = gate => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    gate.classList.add('x-js');
    const seen = new IntersectionObserver(list => list.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('x-in-view');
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

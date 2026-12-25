import { useEffect, useRef, useState } from 'react';

/* Hiện dần một lần khi cuộn tới. */
export default function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return setSeen(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: .15 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`transition duration-700 ${seen ? 'opacity-100' : 'translate-y-4 opacity-0'} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

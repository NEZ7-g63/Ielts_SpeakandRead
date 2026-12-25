import { useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import LoginForm from './LoginForm.jsx';
import Reveal from './Reveal.jsx';

const STATS = [['Chủ đề Speaking', 12], ['Chủ đề từ vựng', 15], ['Từ vựng B2', 190], ['Phần thi nói', 3]];
const TOPICS = [
  ['I', 'Writing', 'Academic Task 1, thư General Training và các dạng Task 2, kèm dàn ý và bài mẫu có chú thích.'],
  ['II', 'Speaking', 'Câu trả lời mẫu cho Part 1, 2 và 3 theo chủ đề; luyện nói và xem từ nào máy chưa nhận ra.'],
  ['III', 'Từ vựng', 'Thẻ ghi nhớ và bài điền từ, lưu lại những từ bạn đã thuộc.'],
  ['IV', 'Tự đánh giá', 'Đề ngẫu nhiên có tính giờ. Khi cài API key, AI ước lượng band theo từng tiêu chí.']
];
const CRITERIA = [
  ['Task Achievement / Task Response', 'Fluency and Coherence'],
  ['Coherence and Cohesion', 'Pronunciation'],
  ['Lexical Resource', 'Lexical Resource'],
  ['Grammatical Range and Accuracy', 'Grammatical Range and Accuracy']
];
const NOTES = [
  ['often argued', 'diễn đạt lại đề bài một cách khách quan.'],
  ['While', 'ghi nhận ý kiến đối lập.'],
  ['shared', 'nêu rõ lập trường của người viết.']
];

const section = 'mx-auto max-w-5xl px-4 py-11 md:px-10';
const heading = 'text-3xl font-semibold';
const mark = 'border-b-2 border-accent';

function Flip() {
  const [on, setOn] = useState(false);
  const face = 'absolute inset-0 flex flex-col items-center justify-center gap-2 rounded border border-rule [backface-visibility:hidden]';
  return (
    <button type="button" aria-label="Lật thẻ" onClick={() => setOn(!on)} className="mt-4 block h-52 w-full [perspective:1000px]">
      <span className={`relative block h-full transition-transform duration-500 [transform-style:preserve-3d] ${on ? '[transform:rotateY(180deg)]' : ''}`}>
        <span className={`${face} bg-paper`}><strong className="text-3xl">sustainable</strong><small className="text-mut">adjective · bấm để xem nghĩa</small></span>
        <span className={`${face} bg-deep text-white [transform:rotateY(180deg)]`}><strong className="text-3xl">bền vững</strong><small className="text-indigo-200">sustainable development</small></span>
      </span>
    </button>
  );
}

function ScrollBar() {
  const ref = useRef(null);
  useEffect(() => {
    const move = () => { ref.current.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; };
    addEventListener('scroll', move, { passive: true });
    return () => removeEventListener('scroll', move);
  }, []);
  return <div ref={ref} aria-hidden="true" className="fixed top-0 left-0 z-30 h-0.5 w-full origin-left scale-x-0 bg-accent" />;
}

export default function App() {
  const [checking, setChecking] = useState(true);
  const email = useRef(null);
  const contents = useRef(null);
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  useEffect(() => {
    api('/auth/me')
      .then(({ user }) => user ? location.replace('/writing.html') : setChecking(false))
      .catch(() => setChecking(false));
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip text-[17px] leading-relaxed">
      <ScrollBar />
      <header className="flex items-center gap-4 border-b-4 border-double border-rule px-4 py-3 md:px-10">
        <span className="text-2xl font-bold">IELTS Study</span>
        <span className="hidden border-l border-rule pl-4 text-mut md:block">Writing &amp; Speaking</span>
        <button type="button" className="ml-auto rounded-sm border border-accent px-4 py-2 font-semibold text-accent transition hover:bg-accent hover:text-page"
          onClick={() => { scrollTo({ top: 0, behavior: calm() }); email.current.focus({ preventScroll: true }); }}>Đăng nhập</button>
      </header>

      <main>
        <div className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-9 md:grid-cols-[1.25fr_1fr] md:gap-14 md:px-10 md:py-16">
          <div className="animate-rise">
            <p className="mb-1 text-sm font-bold text-accent">Tài liệu tự học IELTS</p>
            <h1 className="mb-4 text-4xl font-semibold text-balance md:text-5xl">Học viết và nói <span className="inline-block animate-rise text-accent [animation-delay:.25s]">có phương pháp</span></h1>
            <p className="mb-5 max-w-[46ch] text-lg text-mut">Nắm cấu trúc từng dạng bài, đối chiếu với bài mẫu có chú thích, mở rộng vốn từ học thuật và tự đánh giá theo đúng tiêu chí chấm thi.</p>
            <button type="button" className="border-b border-current py-1 font-semibold text-accent" onClick={() => contents.current.scrollIntoView({ behavior: calm() })}>Xem mục lục ↓</button>
          </div>
          <LoginForm checking={checking} emailRef={email} />
        </div>

        <Reveal as="dl" className="mx-auto grid max-w-5xl grid-cols-2 gap-y-5 border-y border-rule px-4 py-6 text-center md:grid-cols-4">
          {STATS.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse border-rule md:[&+&]:border-l">
              <dt className="text-sm text-mut">{label}</dt><dd className="text-4xl font-semibold">{value}</dd>
            </div>
          ))}
        </Reveal>

        <div ref={contents}>
          <Reveal className={section}>
            <h2 className={heading}>Mục lục</h2>
            <ol className="mt-4 grid gap-x-12 md:grid-cols-2">
              {TOPICS.map(([no, title, text]) => (
                <li key={no} className="grid grid-cols-[48px_1fr] border-t border-rule py-4 transition-colors hover:border-accent">
                  <span className="text-2xl font-semibold text-accent">{no}.</span>
                  <div><h3 className="text-xl font-semibold">{title}</h3><p className="mt-1 text-mut">{text}</p></div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <Reveal className={section}>
          <h2 className={heading}>Tiêu chí chấm thi</h2>
          <table className="mt-4 w-full border-y-2 border-ink text-left">
            <thead><tr className="border-b border-ink"><th scope="col" className="p-3 text-lg">Writing</th><th scope="col" className="p-3 text-lg">Speaking</th></tr></thead>
            <tbody>{CRITERIA.map(([w, s]) => (
              <tr key={w} className="border-b border-rule transition-colors hover:bg-accent/5"><td className="p-3">{w}</td><td className="p-3">{s}</td></tr>
            ))}</tbody>
          </table>
          <p className="mt-2 text-[15px] text-mut">Mỗi kỹ năng được chấm theo bốn tiêu chí, trọng số bằng nhau.</p>
        </Reveal>

        <Reveal className={`${section} grid items-start gap-12 md:grid-cols-[1.4fr_1fr]`}>
          <figure className="rounded border border-rule bg-paper p-7 transition-shadow hover:shadow-lg">
            <figcaption className="border-b border-rule pb-2 text-sm text-mut">Đoạn mở bài mẫu · Task 2</figcaption>
            <p className="my-4 text-lg leading-loose">It is <span className={mark}>often argued</span> that university education should be free for all students. <span className={mark}>While</span> this would widen access, I believe the cost ought to be <span className={mark}>shared</span> between governments and graduates.</p>
            <ol className="list-decimal pl-5 text-[15px] text-mut">{NOTES.map(([word, note]) => <li key={word}><b>{word}</b>: {note}</li>)}</ol>
          </figure>
          <div><h2 className={heading}>Thuật ngữ</h2><Flip /></div>
        </Reveal>
      </main>

      <Reveal as="footer" className="border-t-4 border-double border-rule px-4 py-7 text-center text-mut">
        Website này dùng để luyện tập IELTS cho Duy Anh
      </Reveal>
    </div>
  );
}

import { useState } from 'react';
import type { AppData } from '../types';
import { countCorrect, gradeAnswer } from '../logic/quiz';
import type { QuizAnswer } from '../logic/quiz';
import { fa } from '../format';

// آزمون یک جلسهٔ تمرینی مستقل است: جعبه و زمان مرور کارت‌ها را تغییر نمی‌دهد
export default function QuizPage({ deckId, data }: { deckId: string; data: AppData }) {
  const [cards] = useState(() => data.cards.filter((c) => c.deckId === deckId));
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [checked, setChecked] = useState(false);

  if (cards.length === 0) return <p>این مجموعه کارتی ندارد.</p>;

  if (index >= cards.length) {
    const correct = countCorrect(answers);
    const mistakes = answers.filter((a) => !a.ok);
    return (
      <section>
        <article>
          <h1>نتیجهٔ آزمون</h1>
          <p>درست: {fa(correct)}، غلط: {fa(answers.length - correct)}</p>
          <button onClick={() => { setIndex(0); setInput(''); setAnswers([]); setChecked(false); }}>آزمون دوباره</button>
        </article>
        {mistakes.map((m, i) => (
          <article key={i}>
            <p><strong>{m.question}</strong></p>
            <p>پاسخ شما: {m.given.trim() === '' ? 'بدون پاسخ' : m.given}</p>
            <p>جواب درست: {m.correctAnswer}</p>
          </article>
        ))}
      </section>
    );
  }

  const card = cards[index];
  const current = checked ? answers[index] : undefined;

  function submit() {
    if (checked) return; // جلوگیری از ثبت دوباره
    setAnswers([...answers, gradeAnswer(card, input)]);
    setChecked(true);
  }

  function next() {
    setIndex(index + 1);
    setInput('');
    setChecked(false);
  }

  return (
    <section>
      <p>سؤال {fa(index + 1)} از {fa(cards.length)}</p>
      <article>
        <h2>{card.question}</h2>
        <form onSubmit={(e) => { e.preventDefault(); if (checked) next(); else submit(); }}>
          <input dir="auto" value={input} disabled={checked} onChange={(e) => setInput(e.target.value)} placeholder="پاسخ خود را بنویسید" />
          {!current && <button type="submit">ثبت پاسخ</button>}
        </form>
        {current && (
          <>
            <p className={current.ok ? 'ok' : 'warn'}>{current.ok ? 'درست بود.' : 'اشتباه بود.'}</p>
            {!current.ok && <p>جواب درست: {current.correctAnswer}</p>}
            <button onClick={next}>{index + 1 === cards.length ? 'مشاهدهٔ نتیجه' : 'سؤال بعدی'}</button>
          </>
        )}
      </article>
    </section>
  );
}

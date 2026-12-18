import { useState } from 'react';
import type { AppData, Update } from '../types';
import type { History } from '../logic/history';
import { useCountdown } from '../useCountdown';
import { fa } from '../format';

const SECONDS = 15;
const WARNING_SECONDS = 5;

interface Actions { answer: (cardId: string, correct: boolean, timedOut: boolean) => void; undo: () => void; redo: () => void }
interface Props { data: AppData; update: Update; history: History; actions: Actions }

export default function StudyPage({ data, update, history, actions }: Props) {
  const [shownId, setShownId] = useState('');
  const s = data.session;
  const card = s ? data.cards.find((c) => c.id === s.queue[s.index]) : undefined;
  const running = s !== null && s.endedAt === null && s.timed && card !== undefined;

  const answer = (correct: boolean, timedOut = false) => {
    if (!card) return;
    setShownId('');
    actions.answer(card.id, correct, timedOut);
  };
  const left = useCountdown(running, card?.id ?? '', SECONDS, () => answer(false, true));

  if (!s) return <p>جلسه‌ای باز نیست. از صفحهٔ مجموعه‌ها شروع کنید.</p>;

  if (s.endedAt !== null || !card) {
    const total = s.correct + s.wrong;
    const seconds = Math.round(((s.endedAt ?? Date.now()) - s.startedAt) / 1000);
    return (
      <article>
        <h1>نتیجهٔ جلسه</h1>
        <p>درست: {fa(s.correct)}، غلط: {fa(s.wrong)}</p>
        <p>موفقیت: {fa(total ? Math.round((s.correct / total) * 100) : 0)}٪</p>
        <p>مدت: {fa(seconds)} ثانیه</p>
        <p>کارت‌هایی که جعبه‌شان تغییر کرد: {fa(s.changed)}</p>
        {s.timed && <p>کارت‌هایی که زمانشان تمام شد: {fa(s.timedOut)}</p>}
        <button onClick={() => update((d) => ({ ...d, session: null }))}>بستن</button>
      </article>
    );
  }

  return (
    <section>
      <p>کارت {fa(s.index + 1)} از {fa(s.queue.length)}، درست: {fa(s.correct)}، غلط: {fa(s.wrong)}</p>
      {s.timed && <p className={left <= WARNING_SECONDS ? 'warn' : ''}>{fa(left)} ثانیه</p>}
      <article className="study">
        <h2>{card.question}</h2>
        {shownId === card.id ? (
          <>
            <p className="answer">{card.answer}</p>
            <div className="row">
              <button onClick={() => answer(true)}>بلد بودم</button>
              <button onClick={() => answer(false)}>بلد نبودم</button>
            </div>
          </>
        ) : (
          <button onClick={() => setShownId(card.id)}>نمایش پاسخ</button>
        )}
      </article>
      {!s.timed && (
        <div className="row">
          <button disabled={history.undo.length === 0} onClick={() => { setShownId(''); actions.undo(); }}>برگرداندن (Undo)</button>
          <button disabled={history.redo.length === 0} onClick={() => { setShownId(''); actions.redo(); }}>اعمال دوباره (Redo)</button>
        </div>
      )}
      <button onClick={() => update((d) => ({ ...d, session: d.session && { ...d.session, endedAt: Date.now() } }))}>پایان جلسه</button>
    </section>
  );
}

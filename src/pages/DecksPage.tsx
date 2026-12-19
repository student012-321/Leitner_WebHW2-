import { useState } from 'react';
import type { AppData, Deck, Update } from '../types';
import { activeSession, dueCards, startSession } from '../logic/session';
import { fa } from '../format';

interface Props { data: AppData; update: Update; onOpen: (id: string) => void; onQuiz: (id: string) => void; onStudy: () => void }

export default function DecksPage({ data, update, onOpen, onQuiz, onStudy }: Props) {
  const [name, setName] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const now = Date.now();
  const active = activeSession(data.session);
  const activeName = data.decks.find((d) => d.id === active?.deckId)?.name ?? '';

  function save() {
    const clean = name.trim();
    if (!clean) return setMessage('نام مجموعه نباید خالی باشد.');
    if (data.decks.some((d) => d.id !== editing && d.name.toLowerCase() === clean.toLowerCase()))
      return setMessage('این نام تکراری است.');
    const id = editing ?? crypto.randomUUID();
    update((d) => ({
      ...d,
      decks: editing ? d.decks.map((x) => (x.id === id ? { id, name: clean } : x)) : [...d.decks, { id, name: clean }],
    }));
    setName(''); setEditing(null); setMessage('');
  }

  function remove(deck: Deck) {
    if (!confirm(`«${deck.name}» و همهٔ کارت‌هایش حذف شود؟`)) return;
    update((d) => ({
      ...d,
      decks: d.decks.filter((x) => x.id !== deck.id),
      cards: d.cards.filter((c) => c.deckId !== deck.id),
      session: d.session?.deckId === deck.id ? null : d.session,
    }));
    if (editing === deck.id) { setEditing(null); setName(''); }
  }

  function study(deckId: string, timed: boolean) {
    if (active) return setMessage(`ابتدا جلسهٔ نیمه‌تمام «${activeName}» را ادامه دهید یا تمام کنید.`);
    const cards = data.cards.filter((c) => c.deckId === deckId);
    const due = dueCards(cards, Date.now());
    if (due.length === 0) {
      const next = Math.min(...cards.map((c) => c.nextReviewAt));
      return setMessage(cards.length ? `کارت آماده‌ای نیست. مرور بعدی: ${new Date(next).toLocaleString('fa-IR')}` : 'این مجموعه کارتی ندارد.');
    }
    setMessage('');
    update((d) => ({ ...d, session: startSession(deckId, due, Date.now(), timed) }));
    onStudy();
  }

  return (
    <section>
      <div className="row">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام مجموعه" />
        <button onClick={save}>{editing ? 'ذخیرهٔ نام' : 'ساخت مجموعه'}</button>
      </div>
      {message && <p className="error">{message}</p>}
      {active && <p>جلسهٔ نیمه‌تمامی در «{activeName}» دارید. تا پایان آن، مطالعهٔ مجموعهٔ دیگر ممکن نیست.</p>}
      {data.decks.length === 0 && <p>هنوز مجموعه‌ای ندارید. اولی را بسازید.</p>}
      {data.decks.map((deck) => {
        const cards = data.cards.filter((c) => c.deckId === deck.id);
        return (
          <article key={deck.id}>
            <h2>{deck.name}</h2>
            <p>{fa(cards.length)} کارت، {fa(dueCards(cards, now).length)} آمادهٔ مرور</p>
            <div className="row">
              {active?.deckId === deck.id ? (
                <button onClick={onStudy}>ادامهٔ جلسهٔ نیمه‌تمام</button>
              ) : (
                <>
                  <button disabled={active !== null} onClick={() => study(deck.id, false)}>شروع مطالعه</button>
                  <button disabled={active !== null} onClick={() => study(deck.id, true)}>حالت زمان‌دار</button>
                </>
              )}
              <button onClick={() => onOpen(deck.id)}>کارت‌ها</button>
              <button onClick={() => onQuiz(deck.id)}>آزمون نوشتاری</button>
              <button onClick={() => { setEditing(deck.id); setName(deck.name); }}>ویرایش</button>
              <button onClick={() => remove(deck)}>حذف</button>
            </div>
          </article>
        );
      })}
    </section>
  );
}

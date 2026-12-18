import { useState } from 'react';
import type { AppData, Flashcard, Update } from '../types';
import { removeCard } from '../logic/session';
import { applyCloze, parseCloze } from '../logic/cloze';
import { fa } from '../format';

interface Props { deckId: string; data: AppData; update: Update }

export default function CardsPage({ deckId, data, update }: Props) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [editing, setEditing] = useState<Flashcard | null>(null);
  const [cloze, setCloze] = useState(false);
  const [error, setError] = useState('');
  const cards = data.cards.filter((c) => c.deckId === deckId);

  const reset = () => { setQuestion(''); setAnswer(''); setEditing(null); setCloze(false); setError(''); };

  function save() {
    if (cloze) {
      const parsed = parseCloze(question);
      if (!parsed.ok) return setError(parsed.error);
      const groupId = editing?.groupId ?? crypto.randomUUID();
      update((d) => applyCloze(d, deckId, groupId, question.trim(), parsed.blanks, Date.now()));
      return reset();
    }
    const text = { question: question.trim(), answer: answer.trim() };
    if (!text.question || !text.answer) return setError('سؤال و پاسخ نباید خالی باشند.');
    update((d) => ({
      ...d,
      cards: editing
        ? d.cards.map((c) => (c.id === editing.id ? { ...c, ...text } : c))
        : [...d.cards, { ...text, id: crypto.randomUUID(), deckId, box: 1, nextReviewAt: Date.now(), groupId: null, source: null }],
    }));
    reset();
  }

  function edit(card: Flashcard) {
    setError('');
    setEditing(card);
    if (card.source !== null) { setCloze(true); setQuestion(card.source); return; }
    setCloze(false); setQuestion(card.question); setAnswer(card.answer);
  }

  return (
    <section>
      <h1>{data.decks.find((d) => d.id === deckId)?.name}</h1>
      <label>
        <input type="checkbox" checked={cloze} disabled={editing !== null} onChange={(e) => setCloze(e.target.checked)} />
        کارت جای خالی
      </label>
      <textarea value={question} onChange={(e) => setQuestion(e.target.value)}
        placeholder={cloze ? 'مثلاً: پایتخت ایران [[تهران]] است' : 'سؤال'} />
      {!cloze && <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="پاسخ" />}
      <div className="row">
        <button onClick={save}>{editing ? 'ذخیرهٔ تغییرات' : 'افزودن کارت'}</button>
        {editing && <button onClick={reset}>انصراف</button>}
      </div>
      {error && <p className="error">{error}</p>}
      {cards.length === 0 && <p>این مجموعه هنوز کارتی ندارد.</p>}
      {cards.map((card) => (
        <article key={card.id}>
          <p><strong>{card.question}</strong></p>
          <p>{card.answer}</p>
          <div className="row">
            <span>جعبهٔ {fa(card.box)}</span>
            <button onClick={() => edit(card)}>ویرایش</button>
            <button onClick={() => { if (confirm('کارت حذف شود؟')) { update((d) => removeCard(d, card.id, Date.now())); reset(); } }}>حذف</button>
          </div>
        </article>
      ))}
    </section>
  );
}

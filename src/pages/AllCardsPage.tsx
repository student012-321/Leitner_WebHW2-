import { useState } from 'react';
import type { AppData } from '../types';

export default function AllCardsPage({ data }: { data: AppData }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const now = Date.now();
  const q = query.trim().toLowerCase();
  const visible = data.cards.filter((c) =>
    (c.question.toLowerCase().includes(q) || c.answer.toLowerCase().includes(q)) &&
    (filter === 'all' || (filter === 'due') === (c.nextReviewAt <= now)));

  return (
    <section>
      <div className="row">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جست‌وجو در سؤال و پاسخ" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">همه</option>
          <option value="due">سررسیدشده</option>
          <option value="later">سررسیدنشده</option>
        </select>
      </div>
      {visible.length === 0 && <p>کارتی پیدا نشد.</p>}
      {visible.map((c) => (
        <article key={c.id}><p><strong>{c.question}</strong></p><p>{c.answer}</p></article>
      ))}
    </section>
  );
}

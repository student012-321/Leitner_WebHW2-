import { useState } from 'react';
import type { AppData, Update } from '../types';
import { parseImport } from '../storage';

export default function SettingsPage({ data, update }: { data: AppData; update: Update }) {
  const [message, setMessage] = useState('');

  function exportJson() {
    const body = JSON.stringify({ decks: data.decks, cards: data.cards }, null, 2);
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leitner-export.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importJson(file: File | undefined) {
    if (!file) return;
    const result = parseImport(await file.text());
    if (!result.ok) return setMessage(result.error);
    if (!confirm('داده‌های فعلی با محتوای فایل جایگزین شود؟')) return;
    update((d) => ({ ...d, decks: result.decks, cards: result.cards, session: null }));
    setMessage('ورود داده انجام شد.');
  }

  return (
    <section>
      <label>
        <input type="checkbox" checked={data.settings.testMode}
          onChange={(e) => { const testMode = e.target.checked; update((d) => ({ ...d, settings: { testMode } })); }} />
        حالت آزمایشی (فاصلهٔ مرور بر حسب دقیقه)
      </label>
      <div className="row">
        <button onClick={exportJson}>خروجی JSON</button>
        <input type="file" accept="application/json,.json" onChange={(e) => { void importJson(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
      {message && <p>{message}</p>}
    </section>
  );
}

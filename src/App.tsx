import { useEffect, useState } from 'react';
import { loadData, saveData } from './storage';
import type { Update } from './types';
import { answerWithHistory, emptyHistory, redoAnswer, undoAnswer } from './logic/history';
import type { Store } from './logic/history';
import DecksPage from './pages/DecksPage';
import CardsPage from './pages/CardsPage';
import StudyPage from './pages/StudyPage';
import AllCardsPage from './pages/AllCardsPage';
import SettingsPage from './pages/SettingsPage';
import QuizPage from './pages/QuizPage';

const TABS = { decks: 'مجموعه‌ها', study: 'مطالعه', all: 'همهٔ کارت‌ها', settings: 'تنظیمات' };
type Page = keyof typeof TABS | 'cards' | 'quiz';
const TAB_KEYS: (keyof typeof TABS)[] = ['decks', 'study', 'all', 'settings'];

export default function App() {
  const [store, setStore] = useState<Store>(() => ({ data: loadData(), history: emptyHistory }));
  const { data, history } = store;
  // هر تغییر دیگر غیر از پاسخ‌دادن، Undo/Redo را پاک می‌کند تا تاریخچه با داده ناسازگار نشود
  const update: Update = (change) => setStore((s) => ({ data: change(s.data), history: emptyHistory }));
  const actions = {
    answer: (cardId: string, correct: boolean, timedOut: boolean) =>
      setStore((s) => answerWithHistory(s, cardId, correct, Date.now(), timedOut)),
    undo: () => setStore(undoAnswer),
    redo: () => setStore(redoAnswer),
  };
  const [page, setPage] = useState<Page>('decks');
  const [deckId, setDeckId] = useState('');
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => setSaveFailed(!saveData(data)), [data]);

  const open = (id: string) => { setDeckId(id); setPage('cards'); };
  const openQuiz = (id: string) => { setDeckId(id); setPage('quiz'); };

  return (
    <main>
      <nav>
        {TAB_KEYS.map((key) => (
          <button key={key} aria-current={page === key} onClick={() => setPage(key)}>{TABS[key]}</button>
        ))}
      </nav>
      {saveFailed && <p className="error">ذخیره‌سازی ناموفق بود.</p>}
      {page === 'decks' && <DecksPage data={data} update={update} onOpen={open} onQuiz={openQuiz} onStudy={() => setPage('study')} />}
      {page === 'cards' && <CardsPage key={deckId} deckId={deckId} data={data} update={update} />}
      {page === 'study' && <StudyPage data={data} update={update} history={history} actions={actions} />}
      {page === 'all' && <AllCardsPage data={data} />}
      {page === 'quiz' && <QuizPage key={deckId} deckId={deckId} data={data} />}
      {page === 'settings' && <SettingsPage data={data} update={update} />}
    </main>
  );
}

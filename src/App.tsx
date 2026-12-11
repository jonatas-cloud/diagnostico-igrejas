import { useEffect, useMemo, useState } from 'react';
import { QUESTIONS } from './data/questions';
import { Answers, diagnose } from './engine/diagnosis';
import OpeningScreen from './components/OpeningScreen';
import QuestionScreen from './components/QuestionScreen';
import ResultScreen from './components/ResultScreen';

export interface Session {
  church: string;
  city: string;
  answers: Answers;
  step: number; // -1 = abertura, 0..9 = perguntas, 10 = resultado
  finishedAt?: string; // ISO
}

const KEY = 'diagnostico-toledo-v1';
const EMPTY: Session = { church: '', city: '', answers: {}, step: -1 };

function load(): Session {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...EMPTY, ...JSON.parse(raw) };
  } catch {
    /* sem armazenamento: começa do zero */
  }
  return EMPTY;
}

export default function App() {
  const [s, setS] = useState<Session>(load);

  // Guarda a sessão para não perder a call se a página recarregar.
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignora */
    }
  }, [s]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [s.step]);

  const diagnosis = useMemo(() => (s.step >= QUESTIONS.length ? diagnose(s.answers) : null), [s.step, s.answers]);

  const goTo = (step: number) =>
    setS((prev) => ({
      ...prev,
      step,
      finishedAt: step >= QUESTIONS.length ? new Date().toISOString() : prev.finishedAt,
    }));

  const restart = () => setS(EMPTY);

  if (s.step < 0) {
    return (
      <OpeningScreen
        church={s.church}
        city={s.city}
        onChange={(church, city) => setS((p) => ({ ...p, church, city }))}
        onStart={() => goTo(0)}
      />
    );
  }

  if (s.step < QUESTIONS.length) {
    const q = QUESTIONS[s.step];
    return (
      <QuestionScreen
        key={q.id}
        question={q}
        index={s.step}
        total={QUESTIONS.length}
        value={q.kind === 'choice' ? s.answers[q.id] : undefined}
        church={s.church}
        city={s.city}
        onText={(church, city) => setS((p) => ({ ...p, church, city }))}
        onAnswer={(value) => {
          setS((p) => ({ ...p, answers: { ...p.answers, [q.id]: value } }));
          goTo(s.step + 1);
        }}
        onNext={() => goTo(s.step + 1)}
        onBack={() => goTo(s.step - 1)}
      />
    );
  }

  return (
    <ResultScreen
      diagnosis={diagnosis!}
      answers={s.answers}
      church={s.church}
      city={s.city}
      finishedAt={s.finishedAt ? new Date(s.finishedAt) : new Date()}
      onReview={() => goTo(QUESTIONS.length - 1)}
      onRestart={restart}
    />
  );
}

import { useEffect, useMemo, useState } from 'react';
import { visibleQuestions } from './data/questions';
import { EMPTY_LEAD, Lead, newDiagnosisCode } from './data/lead';
import { Answers, diagnose } from './engine/diagnosis';
import OpeningScreen from './components/OpeningScreen';
import QuestionScreen from './components/QuestionScreen';
import ResultScreen from './components/ResultScreen';

export interface Session {
  church: string;
  city: string;
  lead: Lead;
  code: string;
  answers: Answers;
  step: number; // -1 = abertura, 0..N-1 = perguntas visíveis, N = resultado
  finishedAt?: string; // ISO
}

const KEY = 'diagnostico-toledo-v1';
const empty = (): Session => ({ church: '', city: '', lead: EMPTY_LEAD, code: '', answers: {}, step: -1 });

function load(): Session {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = { ...empty(), ...JSON.parse(raw) } as Session;
      s.lead = { ...EMPTY_LEAD, ...s.lead };
      return s;
    }
  } catch {
    /* sem armazenamento: começa do zero */
  }
  return empty();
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

  const questions = visibleQuestions(s.answers);
  const total = questions.length;
  const diagnosis = useMemo(() => (s.step >= total ? diagnose(s.answers) : null), [s.step, s.answers, total]);

  // `patch` grava respostas e já calcula o próximo passo com as perguntas visíveis atualizadas.
  const goTo = (step: number, patch?: Answers) =>
    setS((prev) => {
      const answers = patch ? { ...prev.answers, ...patch } : prev.answers;
      const n = visibleQuestions(answers).length;
      return {
        ...prev,
        answers,
        step,
        code: prev.code || newDiagnosisCode(),
        finishedAt: step >= n ? new Date().toISOString() : prev.finishedAt,
      };
    });

  const setLead = (lead: Lead) => setS((p) => ({ ...p, lead }));

  if (s.step < 0) {
    return (
      <OpeningScreen
        church={s.church}
        city={s.city}
        lead={s.lead}
        onChange={(church, city) => setS((p) => ({ ...p, church, city }))}
        onLead={setLead}
        total={total}
        onStart={() => goTo(0)}
      />
    );
  }

  if (s.step < total) {
    const q = questions[s.step];
    return (
      <QuestionScreen
        key={q.id}
        question={q}
        index={s.step}
        total={total}
        answers={s.answers}
        church={s.church}
        city={s.city}
        onText={(church, city) => setS((p) => ({ ...p, church, city }))}
        onAnswer={(patch) => goTo(s.step + 1, patch)}
        onPatch={(patch) => setS((p) => ({ ...p, answers: { ...p.answers, ...patch } }))}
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
      lead={s.lead}
      code={s.code}
      finishedAt={s.finishedAt ? new Date(s.finishedAt) : new Date()}
      onLead={setLead}
      onReview={() => goTo(total - 1)}
      onRestart={() => setS(empty())}
    />
  );
}

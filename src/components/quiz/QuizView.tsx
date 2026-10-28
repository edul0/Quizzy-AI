import { useState } from "react";
import { Check, X, ArrowRight, RotateCcw } from "lucide-react";
import type { StudyMaterial } from "@/lib/quiz-generator";
import { cn } from "@/lib/utils";

function ProgressRing({ value, total, label }: { value: number; total: number; label: string }) {
  const r = 26, c = 2 * Math.PI * r, pct = total ? value / total : 0;
  return (
    <div className="relative h-16 w-16" role="img" aria-label={label}>
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="stroke-muted" />
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" strokeLinecap="round"
          className="stroke-primary transition-all duration-500" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-bold">{value}/{total}</span>
    </div>
  );
}

export function QuizView({ material, onRestartTopic }: { material: StudyMaterial; onRestartTopic: () => void }) {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const total = material.questions.length;
  const q = material.questions[idx]!;

  const choose = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.correctIndex) setScore((s) => s + 1);
  };
  const next = () => {
    if (idx + 1 >= total) return setDone(true);
    setIdx(idx + 1); setSelected(null);
  };
  const redo = () => { setIdx(0); setSelected(null); setScore(0); setDone(false); };

  if (done) {
    const pct = Math.round((score / total) * 100);
    const rec = pct >= 80 ? "Excelente! Você domina o tema. Experimente o próximo nível."
      : pct >= 50 ? "Bom caminho! Revise os flashcards dos pontos que errou e refaça o quiz."
      : "Vale revisar os fundamentos. Estude os flashcards com calma e tente novamente.";
    return (
      <div className="rounded-3xl bg-card p-8 text-center shadow-soft animate-in fade-in zoom-in-95">
        <p className="text-sm font-medium text-muted-foreground">Resultado final</p>
        <p className="mt-2 font-display text-6xl font-extrabold text-primary">{pct}%</p>
        <p className="mt-1 text-muted-foreground">{score} de {total} acertos</p>
        <p className="mx-auto mt-5 max-w-md">{rec}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button onClick={redo} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90"><RotateCcw className="h-4 w-4" />Refazer quiz</button>
          <button onClick={onRestartTopic} className="rounded-full border px-5 py-3 font-semibold hover:bg-muted">Novo tema</button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-card p-6 shadow-soft sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Questão {idx + 1} de {total}</p>
          <p className="text-sm">Placar: <strong className="text-primary">{score}</strong></p>
        </div>
        <ProgressRing value={idx + (selected !== null ? 1 : 0)} total={total} label={`Progresso: ${idx + 1} de ${total}`} />
      </div>
      <h2 key={idx} className="mt-6 text-xl font-bold sm:text-2xl animate-in fade-in slide-in-from-right-2">{q.question}</h2>
      <div className="mt-6 grid gap-3" role="group" aria-label="Alternativas">
        {q.options.map((opt, i) => {
          const isCorrect = i === q.correctIndex, isSel = i === selected, answered = selected !== null;
          return (
            <button key={i} onClick={() => choose(i)} disabled={answered}
              className={cn("flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                !answered && "hover:-translate-y-0.5 hover:border-primary hover:shadow-soft",
                answered && isCorrect && "border-success bg-success-soft",
                answered && isSel && !isCorrect && "border-destructive bg-destructive-soft",
                answered && !isCorrect && !isSel && "opacity-60")}>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-muted text-sm font-bold">
                {answered && isCorrect ? <Check className="h-4 w-4 text-success" /> : answered && isSel ? <X className="h-4 w-4 text-destructive" /> : String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <div className="mt-6 animate-in fade-in slide-in-from-bottom-2" aria-live="polite">
          <div className={cn("rounded-2xl p-4", selected === q.correctIndex ? "bg-success-soft" : "bg-destructive-soft")}>
            <p className="font-bold">{selected === q.correctIndex ? "Correto!" : "Não foi dessa vez."}</p>
            <p className="mt-1 text-sm">{q.explanation}</p>
          </div>
          <button onClick={next} autoFocus className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90">
            {idx + 1 >= total ? "Ver resultado" : "Próxima questão"} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

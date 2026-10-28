import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Loader2, AlertCircle, Cpu } from "lucide-react";
import { Header } from "@/components/quiz/Header";
import { QuizView } from "@/components/quiz/QuizView";
import { Flashcards } from "@/components/quiz/Flashcards";
import { AI_MODE, generateStudyMaterial, type Level, type StudyMaterial } from "@/lib/quiz-generator";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "QuizIA — Gerador Inteligente de Quiz e Flashcards" },
      { name: "description", content: "Transforme qualquer tema em quiz e flashcards para estudar com aprendizagem ativa." },
      { property: "og:title", content: "QuizIA — Gerador Inteligente de Quiz e Flashcards" },
      { property: "og:description", content: "Transforme qualquer tema em quiz e flashcards para estudar com aprendizagem ativa." },
    ],
  }),
  component: Index,
});

const SUGGESTIONS = ["Inteligência Artificial", "Banco de Dados", "Segurança da Informação"];
const LEVELS: Level[] = ["Iniciante", "Intermediário", "Avançado"];
const COUNTS = [3, 5, 8, 10];
const selectCls = "w-full rounded-2xl border-2 bg-card px-4 py-3 font-medium focus:border-primary focus:outline-none";

function Index() {
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<Level>("Iniciante");
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [material, setMaterial] = useState<StudyMaterial | null>(null);
  const [tab, setTab] = useState<"quiz" | "cards">("quiz");
  const [run, setRun] = useState(0);

  const generate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (!topic.trim()) return setError("Digite um tema para estudar.");
    setLoading(true);
    try {
      setMaterial(await generateStudyMaterial(topic, level, count));
      setTab("quiz"); setRun((r) => r + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado ao gerar o material.");
    } finally { setLoading(false); }
  };
  const reset = () => { setMaterial(null); setTopic(""); setError(null); };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-5xl px-5 pb-20">
        {!material ? (
          <section className="pt-6 sm:pt-12">
            <span className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-xs font-bold text-lime-foreground">
              <Sparkles className="h-3.5 w-3.5" /> Aprendizagem ativa com IA
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">
              Transforme qualquer tema em uma <span className="text-primary">experiência de estudo.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">Digite um assunto e receba um quiz comentado e flashcards em segundos.</p>

            <form onSubmit={generate} className="mt-10 rounded-3xl bg-card p-5 shadow-lift sm:p-7" noValidate>
              <label htmlFor="topic" className="font-display text-lg font-bold">O que você quer estudar?</label>
              <input id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ex.: Redes de Computadores"
                aria-invalid={!!error} aria-describedby={error ? "topic-error" : undefined}
                className="mt-3 w-full rounded-2xl border-2 bg-background px-5 py-4 text-lg focus:border-primary focus:outline-none" />
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button type="button" key={s} onClick={() => setTopic(s)}
                    className={cn("rounded-full border px-3 py-1.5 text-sm font-medium transition hover:border-primary hover:bg-secondary", topic === s && "border-primary bg-secondary")}>{s}</button>
                ))}
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <div>
                  <label htmlFor="level" className="text-sm font-semibold">Nível</label>
                  <select id="level" value={level} onChange={(e) => setLevel(e.target.value as Level)} className={cn(selectCls, "mt-1.5")}>
                    {LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="count" className="text-sm font-semibold">Quantidade de questões</label>
                  <select id="count" value={count} onChange={(e) => setCount(Number(e.target.value))} className={cn(selectCls, "mt-1.5")}>
                    {COUNTS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <button type="submit" disabled={loading}
                  className="inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-primary px-6 font-bold text-primary-foreground shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift disabled:opacity-70">
                  {loading ? <><Loader2 className="h-5 w-5 animate-spin" />Gerando…</> : "Gerar material"}
                </button>
              </div>
              {error && (
                <p id="topic-error" role="alert" className="mt-4 flex items-center gap-2 rounded-xl bg-destructive-soft px-4 py-3 text-sm font-medium text-destructive">
                  <AlertCircle className="h-4 w-4" />{error}
                </p>
              )}
              <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
                <Cpu className="h-3.5 w-3.5" /> IA: <span className="rounded-full bg-muted px-2 py-0.5 font-semibold">{AI_MODE}</span>
              </p>
            </form>
          </section>
        ) : (
          <section className="pt-4 animate-in fade-in">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold sm:text-4xl">{material.title}</h1>
                <p className="mt-2 max-w-2xl text-muted-foreground">{material.summary}</p>
              </div>
              <button onClick={reset} className="rounded-full border px-4 py-2 text-sm font-semibold hover:bg-muted">Novo tema</button>
            </div>
            <div role="tablist" aria-label="Modo de estudo" className="mt-6 inline-flex rounded-full bg-muted p-1">
              {(["quiz", "cards"] as const).map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                  className={cn("rounded-full px-5 py-2 text-sm font-semibold transition", tab === t ? "bg-card shadow-soft" : "text-muted-foreground")}>
                  {t === "quiz" ? "Quiz" : `Flashcards (${material.flashcards.length})`}
                </button>
              ))}
            </div>
            <div className="mt-6" role="tabpanel">
              {tab === "quiz" ? <QuizView key={run} material={material} onRestartTopic={reset} /> : <Flashcards cards={material.flashcards} />}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

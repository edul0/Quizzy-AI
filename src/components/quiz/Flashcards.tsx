import { useState } from "react";
import type { Flashcard } from "@/lib/quiz-generator";
import { cn } from "@/lib/utils";

function Card({ card, n }: { card: Flashcard; n: number }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button onClick={() => setFlipped((f) => !f)} aria-pressed={flipped}
      aria-label={`Flashcard ${n}. ${flipped ? "Resposta: " + card.back : "Pergunta: " + card.front}`}
      className="flip-scene h-56 w-full rounded-3xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div className={cn("flip-inner relative h-full w-full", flipped && "flip-flipped")}>
        <div className="flip-face absolute inset-0 flex flex-col rounded-3xl border bg-card p-5 shadow-soft">
          <span className="text-xs font-bold uppercase tracking-wider text-coral">Pergunta {n}</span>
          <p className="mt-3 font-display text-lg font-bold">{card.front}</p>
          <span className="mt-auto text-xs text-muted-foreground">Clique para ver a resposta</span>
        </div>
        <div className="flip-face flip-back absolute inset-0 flex flex-col overflow-auto rounded-3xl bg-primary p-5 text-primary-foreground shadow-lift">
          <span className="text-xs font-bold uppercase tracking-wider text-lime">Resposta</span>
          <p className="mt-3 text-sm leading-relaxed">{card.back}</p>
        </div>
      </div>
    </button>
  );
}

export function Flashcards({ cards }: { cards: Flashcard[] }) {
  if (!cards.length) return <p className="text-muted-foreground">Nenhum flashcard disponível.</p>;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c, i) => <Card key={i} card={c} n={i + 1} />)}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/quiz/Header";
import { AI_MODE, SYSTEM_PROMPT, buildUserPrompt } from "@/lib/quiz-generator";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre o projeto — QuizIA" },
      { name: "description", content: "Tecnologias, arquitetura e prompts usados pelo QuizIA para gerar quizzes e flashcards." },
      { property: "og:title", content: "Sobre o projeto — QuizIA" },
      { property: "og:description", content: "Tecnologias, arquitetura e prompts usados pelo QuizIA." },
    ],
  }),
  component: Sobre,
});

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-card p-6 shadow-soft">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3 space-y-2 text-muted-foreground">{children}</div>
    </section>
  );
}
const Code = ({ children }: { children: string }) => (
  <pre className="whitespace-pre-wrap rounded-2xl bg-muted p-4 font-mono text-sm text-foreground">{children}</pre>
);

function Sobre() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto grid w-full max-w-3xl gap-5 px-5 pb-20 pt-6">
        <h1 className="text-4xl font-extrabold">Sobre o projeto</h1>
        <Block title="Descrição">
          <p>O QuizIA transforma qualquer tema em material de estudo: um quiz de múltipla escolha com correção e explicações, e flashcards para revisão ativa.</p>
        </Block>
        <Block title="Tecnologias">
          <ul className="list-disc pl-5"><li>React 19 + TanStack Start (Vite)</li><li>TypeScript</li><li>Tailwind CSS v4 com design system próprio</li><li>Ícones Lucide</li></ul>
        </Block>
        <Block title="Arquitetura">
          <p>Interface em componentes reutilizáveis (formulário, quiz, flashcards). Toda a geração fica isolada em <code>generateStudyMaterial()</code>, que retorna um JSON validado por <code>validateStudyMaterial()</code>. Para usar um LLM, basta trocar o corpo dessa função por uma chamada ao modelo usando os prompts abaixo.</p>
        </Block>
        <Block title="Modelo de linguagem">
          <p><strong className="text-foreground">{AI_MODE}</strong> — conteúdo gerado a partir de um banco de exemplos e templates que se adaptam ao tema digitado. Funciona sem chave de API.</p>
        </Block>
        <Block title="Prompt de sistema"><Code>{SYSTEM_PROMPT}</Code></Block>
        <Block title="Prompt do usuário"><Code>{buildUserPrompt("{tema}", "Iniciante", 5).replace("Iniciante", "{nível}").replace(/\b5\b/g, "{quantidade}")}</Code></Block>
        <Block title="Como demonstrar">
          <ol className="list-decimal pl-5"><li>Clique em uma sugestão (ex.: Banco de Dados) ou digite "Redes de Computadores".</li><li>Escolha nível e quantidade e clique em "Gerar material".</li><li>Responda o quiz, veja as explicações e o resultado final.</li><li>Abra a aba Flashcards e clique nos cartões para virar.</li><li>Teste um tema livre (ex.: Fotossíntese) para ver os templates adaptativos.</li></ol>
        </Block>
        <Block title="Possíveis evoluções">
          <ul className="list-disc pl-5"><li>Conectar um LLM real para conteúdo específico de qualquer tema.</li><li>Histórico e contas de usuário para acompanhar a evolução.</li><li>Repetição espaçada automática nos flashcards.</li><li>Exportar quiz em PDF e compartilhar com a turma.</li></ul>
        </Block>
      </main>
    </div>
  );
}

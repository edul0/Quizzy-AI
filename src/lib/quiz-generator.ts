/**
 * Geração de conteúdo — módulo isolado.
 * Substitua `generateStudyMaterial` por uma chamada de LLM que retorne o mesmo
 * formato `StudyMaterial` (valide com `validateStudyMaterial`).
 */

export type Level = "Iniciante" | "Intermediário" | "Avançado";

export interface Question {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
export interface Flashcard { front: string; back: string }
export interface StudyMaterial {
  title: string;
  summary: string;
  questions: Question[];
  flashcards: Flashcard[];
}

export const AI_MODE = "Modo demonstração local";

export const SYSTEM_PROMPT =
  "Você é um professor especialista em aprendizagem ativa. Crie material didático correto, claro, sem ambiguidades e sem pegadinhas. Retorne JSON com título, resumo, questões, alternativas, índice da correta, explicação e flashcards.";

export function buildUserPrompt(topic: string, level: Level, count: number) {
  return `Crie um material de estudo sobre "${topic}" para o nível ${level}, com ${count} questões de múltipla escolha (4 alternativas cada, apenas uma correta, com explicação didática) e ${count} flashcards (pergunta e resposta). Responda somente em JSON no formato { "title", "summary", "questions": [{ "question", "options", "correctIndex", "explanation" }], "flashcards": [{ "front", "back" }] }.`;
}

type Fact = { q: string; a: string; wrong: [string, string, string]; why: string; level: 1 | 2 | 3 };

const BANK: Record<string, { keys: string[]; summary: string; facts: Fact[] }> = {
  redes: {
    keys: ["rede", "redes", "tcp", "internet", "protocolo"],
    summary: "Redes de computadores conectam dispositivos para trocar dados por meio de protocolos padronizados organizados em camadas.",
    facts: [
      { level: 1, q: "Qual dispositivo encaminha pacotes entre redes diferentes?", a: "Roteador", wrong: ["Hub", "Repetidor", "Patch panel"], why: "O roteador opera na camada de rede e decide o melhor caminho entre redes distintas usando endereços IP." },
      { level: 1, q: "O que significa a sigla IP?", a: "Internet Protocol", wrong: ["Internal Port", "Interface Program", "Internet Provider"], why: "IP é o protocolo responsável pelo endereçamento e roteamento de pacotes na internet." },
      { level: 1, q: "Qual serviço traduz nomes de domínio em endereços IP?", a: "DNS", wrong: ["DHCP", "FTP", "SMTP"], why: "O DNS funciona como uma agenda: converte nomes como exemplo.com em endereços numéricos." },
      { level: 2, q: "Qual é a principal diferença entre TCP e UDP?", a: "TCP garante entrega ordenada; UDP não", wrong: ["UDP é mais seguro que TCP", "TCP não usa portas", "UDP só funciona em redes locais"], why: "O TCP estabelece conexão e confirma o recebimento; o UDP é mais leve e usado quando a velocidade importa mais." },
      { level: 2, q: "Quantas camadas possui o modelo OSI?", a: "7", wrong: ["4", "5", "9"], why: "O modelo OSI tem sete camadas, da física até a de aplicação." },
      { level: 2, q: "Qual protocolo atribui endereços IP automaticamente?", a: "DHCP", wrong: ["ARP", "ICMP", "DNS"], why: "O DHCP distribui endereços IP e configurações de rede aos dispositivos que se conectam." },
      { level: 3, q: "O que o protocolo ARP resolve?", a: "Endereço IP para endereço MAC", wrong: ["Nome de domínio para IP", "Porta para serviço", "MAC para nome de host"], why: "O ARP descobre o endereço físico (MAC) associado a um IP dentro da rede local." },
      { level: 3, q: "Quantos bits tem um endereço IPv6?", a: "128 bits", wrong: ["32 bits", "64 bits", "256 bits"], why: "O IPv6 usa 128 bits, ampliando enormemente o número de endereços disponíveis." },
      { level: 3, q: "Em qual camada OSI atua um switch tradicional?", a: "Enlace (camada 2)", wrong: ["Física (camada 1)", "Rede (camada 3)", "Transporte (camada 4)"], why: "Switches comuns encaminham quadros com base em endereços MAC, na camada de enlace." },
      { level: 2, q: "Qual porta padrão o HTTPS utiliza?", a: "443", wrong: ["80", "21", "25"], why: "O HTTPS usa a porta 443; o HTTP sem criptografia usa a 80." },
    ],
  },
  ia: {
    keys: ["inteligência artificial", "inteligencia artificial", "ia", "machine learning", "aprendizado", "llm", "neural"],
    summary: "Inteligência Artificial é a área que cria sistemas capazes de aprender padrões a partir de dados e realizar tarefas que exigiriam inteligência humana.",
    facts: [
      { level: 1, q: "O que é aprendizado de máquina?", a: "Sistemas que aprendem padrões a partir de dados", wrong: ["Programas escritos sem nenhum dado", "Robôs físicos com sensores", "Um tipo de banco de dados"], why: "No aprendizado de máquina o modelo ajusta seus parâmetros observando exemplos, em vez de regras escritas à mão." },
      { level: 1, q: "Qual destes é um exemplo de IA no cotidiano?", a: "Recomendação de filmes em streaming", wrong: ["Uma calculadora simples", "Um interruptor de luz", "Um pendrive"], why: "Sistemas de recomendação aprendem suas preferências a partir do histórico de uso." },
      { level: 1, q: "O que significa a sigla LLM?", a: "Large Language Model", wrong: ["Linear Learning Machine", "Logic Language Module", "Long Loop Memory"], why: "LLMs são grandes modelos de linguagem treinados em muitos textos para compreender e gerar linguagem." },
      { level: 2, q: "No aprendizado supervisionado, os dados de treino são…", a: "Rotulados com a resposta esperada", wrong: ["Sempre imagens", "Sem nenhum rótulo", "Gerados pelo próprio modelo"], why: "No supervisionado, cada exemplo vem com o rótulo correto, e o modelo aprende a mapeá-lo." },
      { level: 2, q: "O que é overfitting?", a: "Modelo que decora o treino e generaliza mal", wrong: ["Modelo treinado rápido demais", "Falta de memória no servidor", "Excesso de dados de teste"], why: "Overfitting ocorre quando o modelo se ajusta demais aos dados de treino e erra em dados novos." },
      { level: 2, q: "Qual técnica agrupa dados sem rótulos?", a: "Clusterização", wrong: ["Regressão linear", "Classificação supervisionada", "Validação cruzada"], why: "Clusterização é aprendizado não supervisionado: encontra grupos de itens semelhantes." },
      { level: 3, q: "Qual arquitetura é a base dos LLMs modernos?", a: "Transformer", wrong: ["Perceptron simples", "Árvore de decisão", "K-means"], why: "O Transformer, com o mecanismo de atenção, permite processar sequências longas com eficiência." },
      { level: 3, q: "Para que serve a função de perda (loss)?", a: "Medir o erro do modelo durante o treino", wrong: ["Apagar dados antigos", "Aumentar a velocidade da GPU", "Criptografar o modelo"], why: "A loss quantifica o erro; o otimizador ajusta os pesos para minimizá-la." },
      { level: 3, q: "O que é 'alucinação' em LLMs?", a: "Gerar informação plausível porém falsa", wrong: ["Travamento do modelo", "Uso excessivo de memória", "Responder em outro idioma"], why: "LLMs podem produzir respostas convincentes sem base factual; por isso é importante verificar fontes." },
    ],
  },
  bd: {
    keys: ["banco de dados", "bancos de dados", "sql", "database", "dados"],
    summary: "Bancos de dados organizam, armazenam e recuperam informações de forma estruturada, consistente e segura.",
    facts: [
      { level: 1, q: "O que é uma tabela em um banco relacional?", a: "Conjunto de linhas e colunas sobre uma entidade", wrong: ["Um arquivo de imagem", "Um tipo de servidor", "Uma linguagem de programação"], why: "Cada tabela representa uma entidade; linhas são registros e colunas são atributos." },
      { level: 1, q: "Qual comando SQL busca dados?", a: "SELECT", wrong: ["INSERT", "DELETE", "CREATE"], why: "SELECT consulta registros; INSERT adiciona, DELETE remove e CREATE cria estruturas." },
      { level: 1, q: "O que é uma chave primária?", a: "Identificador único de cada registro", wrong: ["A primeira coluna sempre", "Uma senha do banco", "Um índice opcional duplicado"], why: "A chave primária garante que cada linha possa ser identificada de forma única." },
      { level: 2, q: "Para que serve uma chave estrangeira?", a: "Relacionar registros entre tabelas", wrong: ["Criptografar dados", "Acelerar backups", "Definir o tipo da coluna"], why: "A chave estrangeira referencia a chave primária de outra tabela, mantendo a integridade referencial." },
      { level: 2, q: "Qual cláusula combina linhas de duas tabelas?", a: "JOIN", wrong: ["GROUP BY", "ORDER BY", "LIMIT"], why: "JOIN une tabelas com base em uma condição, normalmente envolvendo chaves." },
      { level: 2, q: "O que a normalização busca reduzir?", a: "Redundância de dados", wrong: ["Número de usuários", "Velocidade de consultas", "Quantidade de tabelas a zero"], why: "Normalizar evita dados repetidos e anomalias de atualização." },
      { level: 3, q: "O que o 'I' de ACID representa?", a: "Isolamento", wrong: ["Integração", "Indexação", "Imutabilidade"], why: "ACID: Atomicidade, Consistência, Isolamento e Durabilidade — garantias de transações." },
      { level: 3, q: "Qual a principal vantagem de um índice?", a: "Acelerar buscas", wrong: ["Reduzir espaço em disco", "Eliminar chaves primárias", "Substituir backups"], why: "Índices funcionam como o sumário de um livro, acelerando leituras ao custo de escrita e espaço." },
    ],
  },
  seg: {
    keys: ["segurança", "seguranca", "cyber", "ciber", "hacker", "criptografia"],
    summary: "Segurança da Informação protege a confidencialidade, a integridade e a disponibilidade dos dados e sistemas.",
    facts: [
      { level: 1, q: "O que é phishing?", a: "Golpe que imita fontes confiáveis para roubar dados", wrong: ["Um tipo de antivírus", "Backup em nuvem", "Uma rede sem fio"], why: "Phishing usa mensagens falsas, como e-mails de 'banco', para enganar a vítima." },
      { level: 1, q: "Qual prática fortalece o login?", a: "Autenticação em dois fatores", wrong: ["Usar a mesma senha em tudo", "Anotar a senha no monitor", "Senhas curtas e simples"], why: "O segundo fator exige algo além da senha, dificultando acessos indevidos." },
      { level: 1, q: "O que compõe a tríade CID?", a: "Confidencialidade, Integridade e Disponibilidade", wrong: ["Controle, Internet e Dados", "Código, Identidade e Domínio", "Cópia, Instalação e Download"], why: "A tríade CID resume os três pilares da segurança da informação." },
      { level: 2, q: "Qual a função de um firewall?", a: "Filtrar o tráfego de rede por regras", wrong: ["Acelerar a internet", "Armazenar senhas", "Gerar backups"], why: "O firewall permite ou bloqueia conexões conforme políticas definidas." },
      { level: 2, q: "O que é ransomware?", a: "Malware que sequestra dados e exige resgate", wrong: ["Ferramenta de backup", "Protocolo de rede", "Atualização de sistema"], why: "O ransomware criptografa arquivos e cobra pagamento pela chave." },
      { level: 3, q: "Na criptografia assimétrica, para cifrar uma mensagem a alguém usa-se…", a: "A chave pública do destinatário", wrong: ["A chave privada do destinatário", "Uma senha compartilhada", "O hash da mensagem"], why: "Qualquer um cifra com a chave pública; só o dono da chave privada decifra." },
      { level: 3, q: "O que é SQL Injection?", a: "Inserção de comandos SQL via entradas não tratadas", wrong: ["Backup de banco de dados", "Otimização de consultas", "Um tipo de índice"], why: "Sem validação/consultas parametrizadas, o atacante manipula a consulta executada." },
      { level: 2, q: "Uma função hash serve para…", a: "Gerar um resumo fixo e verificar integridade", wrong: ["Cifrar de forma reversível", "Comprimir vídeos", "Aumentar a velocidade da rede"], why: "Hashes são de mão única: qualquer alteração no dado muda o resumo." },
    ],
  },
};

function genericFacts(t: string): Fact[] {
  return [
    { level: 1, q: `Qual é o primeiro passo para estudar ${t} de forma eficaz?`, a: "Entender os conceitos fundamentais e o vocabulário", wrong: ["Decorar detalhes avançados primeiro", "Pular a teoria e ignorar exemplos", "Estudar só na véspera da prova"], why: `Dominar a base de ${t} cria âncoras para conectar conhecimentos mais complexos depois.` },
    { level: 1, q: `Por que é útil relacionar ${t} com situações do cotidiano?`, a: "Porque exemplos concretos facilitam a compreensão e a memória", wrong: ["Porque substitui totalmente a teoria", "Porque torna o assunto mais difícil", "Não há benefício nisso"], why: "Conectar teoria e prática ativa memórias significativas e duradouras." },
    { level: 1, q: `Qual fonte é mais confiável para aprender ${t}?`, a: "Livros e materiais de autores reconhecidos na área", wrong: ["Boatos em redes sociais", "Comentários anônimos sem fonte", "Qualquer site sem revisão"], why: "Fontes revisadas reduzem o risco de aprender informações incorretas." },
    { level: 2, q: `Qual técnica ajuda a fixar conceitos de ${t}?`, a: "Prática de recuperação (testar-se)", wrong: ["Apenas reler o material", "Sublinhar tudo", "Estudar com distrações"], why: "Tentar lembrar ativamente fortalece a memória mais do que reler passivamente." },
    { level: 2, q: `Ao revisar ${t}, qual estratégia é mais eficiente a longo prazo?`, a: "Repetição espaçada ao longo de dias", wrong: ["Uma única sessão longa", "Revisar só o que já sabe", "Nunca revisar"], why: "Espaçar as revisões combate a curva do esquecimento." },
    { level: 2, q: `Como identificar lacunas no seu conhecimento de ${t}?`, a: "Explicando o tema com suas próprias palavras", wrong: ["Copiando definições", "Assistindo vídeos acelerados", "Evitando exercícios"], why: "A técnica Feynman revela rapidamente os pontos que ainda não estão claros." },
    { level: 3, q: `Para aprofundar em ${t}, o que é mais indicado?`, a: "Resolver problemas reais e analisar estudos de caso", wrong: ["Apenas ler resumos", "Ignorar casos práticos", "Estudar só definições"], why: "Problemas reais exigem transferir conceitos, o que consolida o domínio avançado." },
    { level: 3, q: `Qual atitude favorece uma visão crítica sobre ${t}?`, a: "Comparar diferentes abordagens e suas limitações", wrong: ["Aceitar a primeira explicação", "Evitar debates", "Ignorar evidências contrárias"], why: "Avaliar perspectivas e limitações é marca do pensamento de nível avançado." },
    { level: 2, q: `Intercalar ${t} com outros temas durante o estudo…`, a: "Melhora a capacidade de distinguir conceitos", wrong: ["Sempre atrapalha o aprendizado", "Não tem nenhum efeito", "Só serve para crianças"], why: "A prática intercalada força o cérebro a escolher a estratégia certa para cada problema." },
    { level: 3, q: `Ensinar ${t} para outra pessoa…`, a: "Consolida e organiza o próprio conhecimento", wrong: ["Só beneficia quem ouve", "Gera confusão sempre", "Dispensa estudar antes"], why: "O 'efeito protegido' mostra que preparar-se para ensinar melhora a compreensão." },
  ];
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function validateStudyMaterial(m: unknown): m is StudyMaterial {
  const x = m as StudyMaterial;
  return !!x && typeof x.title === "string" && Array.isArray(x.questions) && x.questions.length > 0 &&
    x.questions.every((q) => q.options?.length === 4 && q.correctIndex >= 0 && q.correctIndex < 4 && !!q.explanation) &&
    Array.isArray(x.flashcards);
}

export function buildDemoMaterial(topic: string, level: Level, count: number): StudyMaterial {
  const t = topic.trim();
  const lower = t.toLowerCase();
  const entry = Object.values(BANK).find((b) => b.keys.some((k) => new RegExp(`(^|\\W)${k}(\\W|$)`, "i").test(lower)));
  const lvl = level === "Iniciante" ? 1 : level === "Intermediário" ? 2 : 3;
  const seed = [...(t + level)].reduce((s, c) => s + c.charCodeAt(0), 0);
  const pool = entry ? entry.facts : genericFacts(t);
  const sorted = [...pool].sort((a, b) => Math.abs(a.level - lvl) - Math.abs(b.level - lvl));
  const picked = shuffle(sorted.slice(0, Math.max(count, Math.min(pool.length, count + 2))), seed).slice(0, count);
  while (picked.length < count) picked.push(genericFacts(t)[picked.length % 10]!);

  const questions: Question[] = picked.map((f, i) => {
    const options = shuffle([f.a, ...f.wrong], seed + i * 7);
    return { question: f.q, options, correctIndex: options.indexOf(f.a), explanation: f.why };
  });
  return {
    title: `${t} — nível ${level}`,
    summary: entry ? entry.summary : `Material de estudo sobre ${t}, com foco em fundamentos e estratégias de aprendizagem ativa para fixar o conteúdo.`,
    questions,
    flashcards: picked.map((f) => ({ front: f.q, back: `${f.a}. ${f.why}` })),
  };
}

/** Ponto único de geração — troque por uma chamada de LLM quando disponível. */
export async function generateStudyMaterial(topic: string, level: Level, count: number): Promise<StudyMaterial> {
  if (topic.trim().length < 2) throw new Error("Digite um tema com pelo menos 2 caracteres.");
  await new Promise((r) => setTimeout(r, 900));
  const material = buildDemoMaterial(topic, level, count);
  if (!validateStudyMaterial(material)) throw new Error("Não foi possível gerar um material válido.");
  return material;
}

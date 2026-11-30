import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Clock3,
  Code2,
  Globe,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  Rocket,
  Star,
  type LucideIcon,
} from "lucide-react";
import fotoGustavo from "@/assets/fundador-gustavo.jpg";
import fotoPedro from "@/assets/fundador-pedro.jpg";
import { PROJETOS, type Projeto } from "@/config/projetos";
import { OFERTA } from "@/config/oferta";
import { ROTAS } from "@/config/rotas";
import { registrar } from "@/lib/metricas";
import { registrarCliqueProjeto } from "@/lib/ordemProjetos";

/**
 * Linha do tempo da página Sobre.
 *
 * Como o movimento funciona (os estilos ficam em index.css, prefixo "linha-tempo-"):
 * - A linha acompanha o scroll: a ponta fica a ANCORA da altura da tela e segue
 *   o scroll com uma suavização curta. Só muda transform, então não trava a página.
 * - Cada bolinha acende quando a ponta chega nela, e o traço até o card se desenha.
 * - O card entra quando aparece na tela (uma vez só), com o conteúdo em cascata.
 * - Os números do outro lado da linha andam mais devagar que a página (profundidade).
 * - Com "reduzir movimento" ligado no sistema, tudo aparece pronto e parado.
 */

const ANCORA = 0.62; // fração da altura da tela onde fica a ponta da linha
const SUAVIZACAO_MS = 110; // quanto menor, mais colada ao scroll
const PARALLAX = 0.12; // quanto os números atrasam em relação à página
const CENTRO_BOLINHA = "2.875rem"; // altura do centro do ícone do card (p-6 + metade do ícone)

type Extra = "fundadores" | "primeiros-clientes" | "site-google" | "hoje";

interface Marco {
  quando: string;
  titulo: string;
  descricao: string;
  icone: LucideIcon;
  destaque?: boolean;
  /** Frase curta ao lado do número, do outro lado da linha (só no computador). */
  eco: string;
  extra: Extra;
}

const contar = (categoria: Projeto["categoria"]) => PROJETOS.filter((p) => p.categoria === categoria).length;

const NO_AR = [
  { rotulo: "Sites", total: contar("Site") },
  { rotulo: "Sistemas", total: contar("Sistema") },
  { rotulo: "Apps", total: contar("App") },
];

const MARCOS: Marco[] = [
  {
    quando: "O começo",
    titulo: "Gustavo e Pedro fundam a Codifica",
    descricao:
      "Dois desenvolvedores do Rio de Janeiro decidem atender negócios que precisam de presença digital, mas não sabem por onde começar nem querem lidar com agência grande.",
    icone: Lightbulb,
    destaque: true,
    eco: "Onde tudo começou",
    extra: "fundadores",
  },
  {
    quando: "Primeiros projetos",
    titulo: "Os primeiros clientes",
    descricao:
      "Sites para empresas de verdade, como a Consultec (topografia e projetos agrícolas) e o Meio do Mato (espaço de eventos), e os primeiros sistemas sob medida.",
    icone: Rocket,
    eco: "Clientes de verdade",
    extra: "primeiros-clientes",
  },
  {
    quando: "Julho 2026",
    titulo: "Site + Perfil do Google",
    descricao:
      "Começamos o Site + Perfil do Google, um pacote fechado para negócios locais: prévia grátis em horas, preço sem surpresa e acompanhamento de cada etapa pela área do cliente.",
    icone: Star,
    destaque: true,
    eco: "Para negócios locais",
    extra: "site-google",
  },
  {
    quando: "Hoje",
    titulo: "Sites, sistemas e apps no ar",
    descricao:
      "Projetos usados por clientes de verdade: de escritório de advocacia a charcutaria e escola de música.",
    icone: Globe,
    eco: "E a história continua",
    extra: "hoje",
  },
];

const FUNDADORES = [
  {
    nome: "Gustavo",
    foto: fotoGustavo,
    alt: "Gustavo, cofundador da Codifica",
    curso: ["Análise e Desenvolvimento", "de Sistemas"],
    texto: "text-primary",
    selo: "bg-primary/10 text-primary",
    anel: "from-primary/30 to-accent/20 ring-primary/25 group-hover/fundador:ring-primary/60",
  },
  {
    nome: "Pedro Henrique",
    foto: fotoPedro,
    alt: "Pedro Henrique, cofundador da Codifica",
    curso: ["Ciência da", "Computação"],
    texto: "text-accent",
    selo: "bg-accent/10 text-accent",
    anel: "from-accent/30 to-primary/20 ring-accent/25 group-hover/fundador:ring-accent/60",
  },
];

// Os dois clientes citados no texto, com imagem e link vindos do portfólio
const PRIMEIROS_CLIENTES = [
  { id: "consultec", nome: "Consultec" },
  { id: "meio-do-mato", nome: "Meio do Mato" },
].flatMap(({ id, nome }) => {
  const projeto = PROJETOS.find((p) => p.id === id);
  return projeto ? [{ nome, projeto }] : [];
});

const DIFERENCIAIS: { icone: LucideIcon; texto: string }[] = [
  { icone: Clock3, texto: `Prévia grátis em até ${OFERTA.prazoPreviaHoras} horas úteis` },
  { icone: BadgeCheck, texto: "Preço fechado, sem surpresa" },
  { icone: LayoutDashboard, texto: "Cada etapa na área do cliente" },
];

/** Posição do elemento na cascata de entrada do card. */
const ordem = (n: number) => ({ "--ordem": n }) as CSSProperties;

const reduzirMovimento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const moverHolofote = (e: MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

const classeLink =
  "group/link inline-flex items-center gap-1.5 rounded-md text-sm font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60";

const Contador = ({ ate, iniciar, atraso = 0 }: { ate: number; iniciar: boolean; atraso?: number }) => {
  const [valor, setValor] = useState(0);

  useEffect(() => {
    if (!iniciar) return;
    if (reduzirMovimento()) {
      setValor(ate);
      return;
    }
    let raf = 0;
    const inicio = performance.now() + atraso;
    const passo = (agora: number) => {
      const x = Math.min(Math.max((agora - inicio) / 1100, 0), 1);
      setValor(Math.round(ate * (1 - Math.pow(1 - x, 3))));
      if (x < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [ate, iniciar, atraso]);

  return (
    <>
      <span aria-hidden className="tabular-nums">
        {valor}
      </span>
      <span className="sr-only">{ate}</span>
    </>
  );
};

const Infinito = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden className="linha-tempo-infinito mx-auto mt-6 h-9 w-9">
    <defs>
      <linearGradient id="linha-tempo-infinito" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" style={{ stopColor: "hsl(var(--primary))" }} />
        <stop offset="1" style={{ stopColor: "hsl(var(--accent))" }} />
      </linearGradient>
    </defs>
    <path
      pathLength={1}
      d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"
      stroke="url(#linha-tempo-infinito)"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Fundadores = () => (
  <div className="mt-6">
    <div className="linha-tempo-surge mb-6 text-center" style={ordem(3)}>
      <h4 className="bg-gradient-to-r from-primary to-accent bg-clip-text text-lg font-bold text-transparent">
        Nossos Fundadores
      </h4>
      <div className="mx-auto mt-2 h-px w-16 bg-gradient-to-r from-transparent via-primary to-transparent" />
    </div>

    <div className="grid gap-6 sm:grid-cols-2">
      {FUNDADORES.map((f, k) => (
        <div key={f.nome} className="linha-tempo-surge group/fundador text-center" style={ordem(4 + k)}>
          <div
            className={`mx-auto mb-4 grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br shadow-xl ring-2 transition-shadow duration-500 ${f.anel}`}
          >
            <img
              src={f.foto}
              alt={f.alt}
              loading="lazy"
              decoding="async"
              className="h-20 w-20 rounded-full object-cover transition-transform duration-700 ease-out group-hover/fundador:scale-105"
            />
          </div>
          <h5 className="mb-1 text-lg font-bold text-foreground">{f.nome}</h5>
          <span className={`rounded-full px-2 py-1 text-xs font-medium ${f.selo}`}>Co-Fundador</span>
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4 transition-colors duration-500 group-hover/fundador:bg-white/10">
            <div className="mb-2 flex items-center justify-center">
              <Code2 className={`mr-2 h-4 w-4 ${f.texto}`} />
              <span className={`text-xs font-semibold ${f.texto}`}>Formação</span>
            </div>
            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Graduação em
              <br />
              <strong className={f.texto}>
                {f.curso[0]}
                <br />
                {f.curso[1]}
              </strong>
            </p>
          </div>
        </div>
      ))}
    </div>

    <Infinito />
  </div>
);

const PrimeirosClientes = () => (
  <div className="mt-5 grid grid-cols-2 gap-3">
    {PRIMEIROS_CLIENTES.map(({ nome, projeto }, k) => (
      <div key={projeto.id} className="linha-tempo-surge" style={ordem(3 + k)}>
        <a
          href={projeto.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => registrarCliqueProjeto(projeto.id)}
          aria-label={`Abrir o site ${projeto.titulo} em nova aba`}
          className="group/projeto relative flex h-full flex-col overflow-hidden rounded-xl border border-border/60 bg-background/60 transition-colors duration-500 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <div className="aspect-[16/10] overflow-hidden">
            <img
              src={projeto.imagem}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover/projeto:scale-105"
            />
          </div>
          <span className="absolute left-2 top-2 rounded-full border border-white/10 bg-background/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground/80">
            {projeto.categoria}
          </span>
          <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full border border-white/10 bg-background/80 text-foreground/80 transition-colors duration-300 group-hover/projeto:text-primary">
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/projeto:-translate-y-px group-hover/projeto:translate-x-px" />
          </span>
          <div className="p-3">
            <p className="text-sm font-semibold leading-tight text-foreground">{nome}</p>
            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
              {projeto.tags[0]}
              {projeto.tags[1] && <span className="hidden sm:inline"> · {projeto.tags[1]}</span>}
            </p>
          </div>
        </a>
      </div>
    ))}
  </div>
);

const SiteGoogle = () => (
  <>
    <ul className="mt-5 space-y-2.5">
      {DIFERENCIAIS.map(({ icone: Icone, texto }, k) => (
        <li key={texto} className="linha-tempo-surge flex items-center gap-3 text-sm text-foreground/90" style={ordem(3 + k)}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
            <Icone className="h-4 w-4" />
          </span>
          {texto}
        </li>
      ))}
    </ul>
    <div className="linha-tempo-surge mt-5" style={ordem(6)}>
      <Link to={ROTAS.produto} onClick={() => registrar("clique_comecar", "linha_do_tempo_sobre")} className={classeLink}>
        Conhecer o Site + Perfil do Google
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" />
      </Link>
    </div>
  </>
);

const Hoje = ({ visivel }: { visivel: boolean }) => (
  <>
    <dl className="mt-5 grid grid-cols-3 gap-2.5">
      {NO_AR.map(({ rotulo, total }, k) => (
        <div
          key={rotulo}
          className="linha-tempo-surge flex flex-col-reverse items-center rounded-xl border border-border/60 bg-background/60 px-2 py-3"
          style={ordem(3 + k)}
        >
          <dt className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{rotulo}</dt>
          <dd className="font-manrope text-2xl font-bold text-foreground">
            <Contador ate={total} iniciar={visivel} atraso={350 + k * 90} />
          </dd>
        </div>
      ))}
    </dl>
    <div className="linha-tempo-surge mt-5" style={ordem(6)}>
      <Link to="/portfolio" className={classeLink}>
        Ver todos os projetos
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" />
      </Link>
    </div>
  </>
);

const Cartao = ({ marco, visivel }: { marco: Marco; visivel: boolean }) => {
  const { icone: Icone, destaque, extra } = marco;
  const grande = extra === "fundadores";

  return (
    <article
      onMouseMove={moverHolofote}
      className={`linha-tempo-artigo relative overflow-hidden p-6 ${grande ? "rounded-3xl border-2" : "rounded-2xl border"} ${
        destaque
          ? "border-primary/30 bg-gradient-to-br from-primary/10 via-accent/5 to-primary/15 shadow-2xl"
          : "border-border/60 bg-card/80"
      }`}
    >
      <span aria-hidden className="linha-tempo-holofote" />
      <span
        aria-hidden
        className={`pointer-events-none absolute rounded-full ${
          grande ? "-right-20 -top-20 h-40 w-40 bg-primary/10" : "-right-10 -top-10 h-20 w-20 bg-accent/5"
        }`}
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute rounded-full ${
          grande ? "-bottom-10 -left-10 h-24 w-24 bg-accent/10" : "-bottom-6 -left-6 h-12 w-12 bg-primary/5"
        }`}
      />

      <div className="relative">
        <div className="linha-tempo-surge mb-4 flex flex-wrap items-center gap-x-3 gap-y-2" style={ordem(0)}>
          <span
            className={`linha-tempo-icone grid place-items-center rounded-xl p-3 ${
              destaque ? "bg-primary/15 text-primary shadow-md" : "bg-muted text-muted-foreground"
            }`}
          >
            <Icone className="h-5 w-5" />
          </span>
          <span
            className={`rounded-full px-3 py-1 text-sm font-semibold ${
              destaque ? "border border-primary/20 bg-primary/10 text-primary" : "bg-muted/60 text-muted-foreground"
            }`}
          >
            {marco.quando}
          </span>
          {grande && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              Rio de Janeiro
            </span>
          )}
        </div>

        <h3
          className={`linha-tempo-surge mb-3 font-manrope text-xl font-bold ${destaque ? "text-primary" : "text-foreground"}`}
          style={ordem(1)}
        >
          {marco.titulo}
        </h3>
        <p className="linha-tempo-surge text-sm leading-relaxed text-muted-foreground" style={ordem(2)}>
          {marco.descricao}
        </p>

        {extra === "fundadores" && <Fundadores />}
        {extra === "primeiros-clientes" && <PrimeirosClientes />}
        {extra === "site-google" && <SiteGoogle />}
        {extra === "hoje" && <Hoje visivel={visivel} />}
      </div>
    </article>
  );
};

const LinhaDoTempo = () => {
  const linhaRef = useRef<HTMLDivElement>(null);
  const preenchimentoRef = useRef<HTMLDivElement>(null);
  const brilhoRef = useRef<HTMLDivElement>(null);
  const cabecaRef = useRef<HTMLDivElement>(null);
  const rastroRef = useRef<HTMLSpanElement>(null);
  const itensRef = useRef<(HTMLLIElement | null)[]>([]);
  const bolinhasRef = useRef<(HTMLDivElement | null)[]>([]);
  const numerosRef = useRef<(HTMLDivElement | null)[]>([]);

  const [visiveis, setVisiveis] = useState<boolean[]>(() => MARCOS.map(() => false));
  const [alcancados, setAlcancados] = useState(0); // quantas bolinhas a ponta da linha já passou
  const [fimAlcancado, setFimAlcancado] = useState(false);
  const [fimVisto, setFimVisto] = useState(false);

  // Cards: entram quando aparecem na tela e ficam (não somem ao voltar o scroll)
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setVisiveis(MARCOS.map(() => true));
      return;
    }
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          const i = Number((entrada.target as HTMLElement).dataset.indice);
          setVisiveis((v) => (v[i] ? v : v.map((x, k) => x || k === i)));
          observador.unobserve(entrada.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.1 }
    );
    itensRef.current.forEach((el) => el && observador.observe(el));
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    if (fimAlcancado) setFimVisto(true);
  }, [fimAlcancado]);

  // Linha ligada ao scroll
  useEffect(() => {
    const linha = linhaRef.current;
    const preenchimento = preenchimentoRef.current;
    const brilho = brilhoRef.current;
    const cabeca = cabecaRef.current;
    const rastro = rastroRef.current;
    if (!linha || !preenchimento || !brilho || !cabeca || !rastro) return;

    const reduzir = reduzirMovimento();
    let vivo = true;
    let altura = 1;
    let marcos: number[] = []; // centro de cada bolinha, em px a partir do topo da linha
    let atual = -40; // posição da ponta, em px a partir do topo da linha (começa escondida)
    let sentido = 1;
    let raf = 0;
    let ultimoQuadro = 0;
    let alcancadosAgora = -1;
    let fimAgora = false;

    const medir = () => {
      const topo = linha.getBoundingClientRect().top;
      altura = Math.max(linha.offsetHeight, 1);
      marcos = bolinhasRef.current.map((b) => {
        if (!b) return Number.POSITIVE_INFINITY;
        const r = b.getBoundingClientRect();
        return r.top + r.height / 2 - topo;
      });
    };

    const quadro = (agora: number) => {
      raf = 0;
      const dt = ultimoQuadro ? Math.min(agora - ultimoQuadro, 64) : 16.7;
      ultimoQuadro = agora;

      const topo = linha.getBoundingClientRect().top;
      const vh = window.innerHeight;
      const alvo = Math.min(Math.max(vh * ANCORA - topo, -40), altura + 40);

      const antes = atual;
      atual = reduzir ? alvo : atual + (alvo - atual) * (1 - Math.exp(-dt / SUAVIZACAO_MS));
      if (Math.abs(alvo - atual) < 0.5) atual = alvo;
      if (Math.abs(atual - antes) > 0.05) sentido = atual > antes ? 1 : -1;
      const velocidade = Math.min(Math.abs(atual - antes) / dt / 2.5, 1); // 0 parado, 1 rolando rápido

      const p = Math.min(Math.max(atual / altura, 0), 1);
      preenchimento.style.transform = `scaleY(${p})`;
      brilho.style.transform = `scaleY(${p})`;
      cabeca.style.transform = `translate3d(0, ${(p * altura).toFixed(1)}px, 0)`;
      cabeca.style.opacity = p > 0 && p < 1 ? "1" : "0";
      rastro.style.transform = `scaleY(${(sentido * (0.3 + velocidade * 1.2)).toFixed(3)})`;
      rastro.style.opacity = (0.3 + velocidade * 0.7).toFixed(3);

      let n = 0;
      while (n < marcos.length && atual >= marcos[n] - 2) n++;
      if (n !== alcancadosAgora) {
        alcancadosAgora = n;
        setAlcancados(n);
      }
      const fim = atual >= altura - 2;
      if (fim !== fimAgora) {
        fimAgora = fim;
        setFimAlcancado(fim);
      }

      if (!reduzir) {
        numerosRef.current.forEach((el, i) => {
          if (!el || !Number.isFinite(marcos[i])) return;
          const d = topo + marcos[i] - vh / 2; // distância até o meio da tela
          el.style.transform = `translate3d(0, ${(-d * PARALLAX).toFixed(1)}px, 0)`;
          el.style.opacity = Math.max(0.2, 1 - Math.abs(d) / (vh * 0.75)).toFixed(3);
        });
      }

      if (atual !== alvo) raf = requestAnimationFrame(quadro);
      else ultimoQuadro = 0;
    };

    const agendar = () => {
      if (vivo && !raf) raf = requestAnimationFrame(quadro);
    };
    const remedir = () => {
      if (!vivo) return;
      medir();
      agendar();
    };

    medir();
    agendar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", remedir);
    const observadorTamanho = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(remedir);
    observadorTamanho?.observe(linha);
    // a fonte carregando muda a altura dos cards
    document.fonts?.ready.then(remedir).catch(() => undefined);

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", remedir);
      observadorTamanho?.disconnect();
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-background via-card/30 to-background pb-24 pt-4 md:pt-8">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-6xl">
          <header className="mx-auto mb-14 max-w-2xl text-center md:mb-20">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Nossa história
            </span>
            <h2 className="mt-4 text-balance font-manrope text-2xl font-bold md:text-4xl">
              De dois desenvolvedores a {PROJETOS.length} projetos no ar
            </h2>
          </header>

          <div className="relative">
            {/* Linha: trilho apagado, preenchimento que segue o scroll e a ponta brilhante */}
            <div
              ref={linhaRef}
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-5 w-[3px] -translate-x-1/2 md:left-1/2"
              style={{ top: CENTRO_BOLINHA }}
            >
              <div className="absolute inset-0 rounded-full bg-border/60" />
              <div
                ref={brilhoRef}
                className="linha-tempo-preenchimento absolute -inset-x-[5px] inset-y-0 rounded-full bg-gradient-to-r from-transparent via-primary/35 to-transparent"
              />
              <div
                ref={preenchimentoRef}
                className="linha-tempo-preenchimento absolute inset-0 rounded-full bg-gradient-to-b from-primary via-primary to-accent"
              />
              <div ref={cabecaRef} className="absolute left-1/2 top-0 opacity-0 transition-opacity duration-300">
                <span
                  ref={rastroRef}
                  className="absolute bottom-0 -left-[1.5px] h-24 w-[3px] origin-bottom rounded-full bg-gradient-to-b from-transparent to-white/70"
                />
                <span className="linha-tempo-cabeca absolute -left-[7px] -top-[7px] h-3.5 w-3.5 rounded-full bg-white" />
              </div>
            </div>

            <ol>
              {MARCOS.map((marco, i) => {
                const esquerda = i % 2 === 0;
                const Icone = marco.icone;
                return (
                  <li
                    key={marco.titulo}
                    ref={(el) => (itensRef.current[i] = el)}
                    data-indice={i}
                    data-visivel={visiveis[i] ? "true" : "false"}
                    data-alcancado={i < alcancados ? "true" : "false"}
                    data-atual={i === alcancados - 1 ? "true" : "false"}
                    className="relative pb-16 pl-12 md:pb-24 md:pl-0"
                  >
                    {/* Bolinha */}
                    <div
                      ref={(el) => (bolinhasRef.current[i] = el)}
                      aria-hidden
                      className="absolute left-5 z-10 -translate-x-1/2 -translate-y-1/2 md:left-1/2"
                      style={{ top: CENTRO_BOLINHA }}
                    >
                      <span className="linha-tempo-onda" />
                      <span
                        className={`linha-tempo-bolinha grid h-8 w-8 place-items-center rounded-full border-2 md:h-9 md:w-9 ${
                          marco.destaque ? "linha-tempo-bolinha-destaque" : ""
                        }`}
                      >
                        <Icone className="h-4 w-4" />
                      </span>
                    </div>

                    {/* Traço da bolinha até o card */}
                    <span
                      aria-hidden
                      className={`linha-tempo-conector absolute left-9 -mt-px h-[2px] w-3 md:w-[2.375rem] ${
                        esquerda ? "linha-tempo-conector-esquerda md:left-auto md:right-[calc(50%_+_1.125rem)]" : "md:left-[calc(50%_+_1.125rem)]"
                      }`}
                      style={{ top: CENTRO_BOLINHA }}
                    />

                    {/* Número do outro lado da linha (só no computador) */}
                    <div
                      aria-hidden
                      className={`linha-tempo-eco absolute hidden -translate-y-1/2 md:block ${
                        esquerda ? "left-[calc(50%_+_3.5rem)]" : "right-[calc(50%_+_3.5rem)] text-right"
                      }`}
                      style={{ top: CENTRO_BOLINHA }}
                    >
                      <div ref={(el) => (numerosRef.current[i] = el)}>
                        <span className="linha-tempo-numero block font-manrope text-[5.5rem] font-extrabold leading-none tracking-tight lg:text-[7rem]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="mt-3 block text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground/70">
                          {marco.eco}
                        </span>
                      </div>
                    </div>

                    <div className={`md:w-1/2 ${esquerda ? "md:pr-14" : "md:ml-auto md:pl-14"}`}>
                      <div className={`linha-tempo-card ${esquerda ? "linha-tempo-card-esquerda" : "linha-tempo-card-direita"}`}>
                        <Cartao marco={marco} visivel={visiveis[i]} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>

            {/* Fim da linha */}
            <div aria-hidden className="relative h-6">
              <span
                data-alcancado={fimAlcancado ? "true" : "false"}
                className="linha-tempo-fim absolute bottom-0 left-5 h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-full md:left-1/2"
              />
            </div>
          </div>

          <div
            data-visivel={fimVisto ? "true" : "false"}
            className="linha-tempo-proximo mt-2 flex flex-col items-start md:items-center"
          >
            <span aria-hidden className="ml-[19px] h-10 border-l-2 border-dashed border-primary/30 md:ml-0" />
            <Link
              to={ROTAS.produto}
              onClick={() => registrar("clique_comecar", "linha_do_tempo_proximo_capitulo")}
              className="group/link mt-3 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-5 py-2.5 text-sm font-semibold text-foreground transition-colors duration-300 hover:border-primary/50 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              O próximo capítulo pode ser o seu
              <ArrowRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover/link:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LinhaDoTempo;

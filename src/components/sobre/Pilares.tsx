import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Award, Lightbulb, TrendingUp, Users, type LucideIcon } from "lucide-react";
import { OFERTA } from "@/config/oferta";

/**
 * Pilares da página Sobre: cada pilar é um tubo de vidro com líquido.
 *
 * - Quando a seção aparece, o líquido de cada pilar sobe até o nível de repouso, em sequência.
 * - No computador, passar o mouse enche o pilar quase até o topo (com bolhas) e, ao sair, ele esvazia devagar.
 * - No celular (sem mouse), o pilar enche enquanto passa pelo meio da tela.
 * - As ondas param quando a seção sai da tela; com "reduzir movimento" ligado, tudo fica parado.
 *
 * Os estilos ficam em index.css, prefixo "pilar-". As cores de cada pilar vão em --pilar e --pilar-claro (HSL).
 */

interface Pilar {
  icone: LucideIcon;
  titulo: string;
  resumo: string;
  detalhe: string;
  selo: string;
  /** Tom 500 do Tailwind em HSL ("h s% l%"): líquido, brilho e reflexo no chão. */
  cor: string;
  /** Tom 400 do Tailwind em HSL: superfície do líquido, ícone, título e selo. */
  corClara: string;
}

const manutencaoInclusa =
  OFERTA.mesesManutencaoInclusos === 1
    ? "1º mês de manutenção incluso"
    : `${OFERTA.mesesManutencaoInclusos} meses de manutenção inclusos`;

const PILARES: Pilar[] = [
  {
    icone: Lightbulb,
    titulo: "Você vê antes de pagar",
    resumo: "Prévia grátis antes de qualquer cobrança",
    detalhe: "Ninguém compra site no escuro. Mostramos como vai ficar e você decide se segue.",
    selo: `Prévia em até ${OFERTA.prazoPreviaHoras}h úteis`,
    cor: "38 92% 50%", // amber
    corClara: "43 96% 56%",
  },
  {
    icone: Award,
    titulo: "Preço fechado",
    resumo: "Sem surpresa no meio do caminho",
    detalhe: "O valor, o prazo e o que está ou não incluído ficam escritos antes de começar.",
    selo: "Valor e prazo por escrito",
    cor: "217 91% 60%", // blue
    corClara: "213 94% 68%",
  },
  {
    icone: Users,
    titulo: "Fala direto com quem faz",
    resumo: "Sem intermediário e sem atendente",
    detalhe: "Quem responde no WhatsApp é quem desenvolve o seu site ou sistema.",
    selo: "Direto no WhatsApp",
    cor: "160 84% 39%", // emerald
    corClara: "158 64% 52%",
  },
  {
    icone: TrendingUp,
    titulo: "Depois da entrega",
    resumo: "O site não fica abandonado",
    detalhe:
      "Com a manutenção, cuidamos do site e do seu Perfil do Google todo mês. Sem ela, entregamos tudo na sua mão.",
    selo: manutencaoInclusa,
    cor: "350 89% 60%", // rose
    corClara: "351 95% 71%",
  },
];

// Superfície do líquido com dois períodos de onda: com a largura em 200% do tubo,
// deslocar -50% fecha um ciclo inteiro e a animação repete sem emenda.
const ONDA = "M0 10 C13.3 4 26.7 4 40 10 S66.7 16 80 10 S106.7 4 120 10 S146.7 16 160 10 V20 H0 Z";

const BOLHAS = [
  { x: "28%", t: "4px", d: "2.8s", b: "0s" },
  { x: "58%", t: "3px", d: "3.4s", b: "0.9s" },
  { x: "72%", t: "2.5px", d: "2.4s", b: "1.6s" },
];

const Pilares = () => {
  const gradeRef = useRef<HTMLDivElement>(null);
  const tubosRef = useRef<(HTMLDivElement | null)[]>([]);
  const [visivel, setVisivel] = useState(false);
  const [emTela, setEmTela] = useState(false);
  const [ativos, setAtivos] = useState<boolean[]>(() => PILARES.map(() => false));

  // Revela os pilares uma vez e pausa as ondas quando a seção sai da tela
  useEffect(() => {
    const grade = gradeRef.current;
    if (!grade) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisivel(true);
      setEmTela(true);
      return;
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        setEmTela(entrada.isIntersecting);
        if (entrada.intersectionRatio >= 0.15) setVisivel(true);
      },
      { threshold: [0, 0.15] }
    );
    observador.observe(grade);
    return () => observador.disconnect();
  }, []);

  // Sem mouse (celular): o pilar enche enquanto o tubo passa pela faixa do meio da tela
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          const i = Number((entrada.target as HTMLElement).dataset.indice);
          setAtivos((a) =>
            a[i] === entrada.isIntersecting ? a : a.map((x, k) => (k === i ? entrada.isIntersecting : x))
          );
        });
      },
      { rootMargin: "-30% 0px -30% 0px" }
    );
    tubosRef.current.forEach((tubo) => tubo && observador.observe(tubo));
    return () => observador.disconnect();
  }, []);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background via-card/5 to-background py-24">
      <div className="container relative z-10 mx-auto px-4">
        <header className="mx-auto mb-16 max-w-4xl text-center md:mb-20">
          <h2 className="mb-6 font-manrope text-3xl font-bold text-foreground md:text-5xl">Pilares da Codifica</h2>
          <p className="mx-auto max-w-2xl text-balance text-lg leading-relaxed text-muted-foreground md:text-xl">
            Quatro compromissos que valem para todo projeto, do primeiro contato até depois da entrega.
          </p>
        </header>

        <div
          ref={gradeRef}
          data-visivel={visivel ? "true" : "false"}
          data-em-tela={emTela ? "true" : "false"}
          className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-16 md:grid-cols-4 md:gap-x-6 lg:gap-x-10"
        >
          {PILARES.map((pilar, i) => {
            const Icone = pilar.icone;
            return (
              <article
                key={pilar.titulo}
                data-ativo={ativos[i] ? "true" : "false"}
                className="pilar relative flex h-full flex-col items-center text-center"
                style={
                  {
                    "--pilar": pilar.cor,
                    "--pilar-claro": pilar.corClara,
                    "--atraso": `${i * 140}ms`,
                  } as CSSProperties
                }
              >
                {/* Ícone no alto do pilar */}
                <div className="pilar-icone relative z-10 mb-4 grid h-12 w-12 place-items-center rounded-full border md:h-14 md:w-14">
                  <Icone className="h-5 w-5 md:h-6 md:w-6" aria-hidden />
                </div>

                {/* Tubo de vidro com o líquido */}
                <div
                  ref={(el) => (tubosRef.current[i] = el)}
                  data-indice={i}
                  aria-hidden
                  className="pilar-tubo relative h-48 w-12 overflow-hidden rounded-t-md border md:h-56 md:w-14 lg:h-64 lg:w-16"
                >
                  <div className="pilar-nivel absolute inset-0">
                    <div className="pilar-liquido absolute inset-0">
                      <div className="pilar-massa">
                        <svg className="pilar-onda pilar-onda-tras" viewBox="0 0 160 20" preserveAspectRatio="none">
                          <path d={ONDA} />
                        </svg>
                        <svg className="pilar-onda" viewBox="0 0 160 20" preserveAspectRatio="none">
                          <path d={ONDA} />
                        </svg>
                        <div className="pilar-corpo" />
                      </div>
                      <div className="pilar-bolhas">
                        {BOLHAS.map((b) => (
                          <span
                            key={b.x}
                            className="pilar-bolha"
                            style={{ "--x": b.x, "--t": b.t, "--d": b.d, "--b": b.b } as CSSProperties}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="pilar-sombra" />
                  <span className="pilar-reflexo" />
                  {[25, 50, 75].map((y) => (
                    <span key={y} className="pilar-marca" style={{ top: `${y}%` }} />
                  ))}
                </div>

                {/* Base, número e reflexo no chão */}
                <div className="relative flex flex-col items-center">
                  <span aria-hidden className="pilar-chao" />
                  <div className="relative h-3 w-16 rounded-t-sm border-x border-t border-border/60 bg-gradient-to-b from-border/50 to-border/80 md:w-20" />
                  <span className="relative z-10 -mt-1.5 grid h-7 w-7 place-items-center rounded-full border-2 border-white/20 bg-gradient-to-b from-primary to-primary/80 text-xs font-bold text-white shadow-lg md:h-8 md:w-8 md:text-sm">
                    {i + 1}
                  </span>
                </div>

                <div className="mt-6 flex max-w-[15.5rem] flex-1 flex-col items-center">
                  <h3 className="pilar-titulo font-manrope text-base font-bold leading-snug text-foreground md:text-lg lg:text-xl">
                    {pilar.titulo}
                  </h3>
                  <p className="mt-2 text-xs font-medium text-foreground/80 md:text-sm">{pilar.resumo}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground md:text-[13px]">{pilar.detalhe}</p>
                  <div className="mt-auto pt-4">
                    <span className="pilar-selo inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold">
                      {pilar.selo}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Pilares;

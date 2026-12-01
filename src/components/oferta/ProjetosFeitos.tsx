import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type TouchEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Secao } from "@/components/oferta/Base";
import { PROJETOS_OFERTA } from "@/config/projetos";
import { registrarCliqueProjeto } from "@/lib/ordemProjetos";

/**
 * "Projetos que já fizemos": vitrine com um projeto por vez, numa janela de navegador com o
 * endereço real do site, e a lista dos nomes ao lado (embaixo no celular).
 * - passa sozinha de projeto em projeto, sem parar, a cada TEMPO_MS; a linha ao lado do nome
 *   ativo mostra o tempo;
 * - a troca é fluida: o print novo aparece num esmaecimento longo e, enquanto está na tela,
 *   vai se aproximando devagar (no fim, o próximo já entra por cima);
 * - clicar num nome, usar as setas do teclado ou arrastar o print para o lado pula para o
 *   projeto, e a sequência continua dali;
 * - só pausa fora da tela e enquanto a pessoa navega pelo teclado na lista.
 * Projetos em config/projetos.ts (PROJETOS_OFERTA). Estilos em index.css, prefixo "projetos-".
 */

const TEMPO_MS = 5000;

const dominio = (url?: string) => (url ? new URL(url).hostname.replace(/^www\./, "") : "");

const ProjetosFeitos = () => {
  const total = PROJETOS_OFERTA.length;
  const [ativo, setAtivo] = useState(0);
  const [volta, setVolta] = useState(0); // reinicia a linha quando a pessoa escolhe um projeto
  const [emTela, setEmTela] = useState(false);
  const [comecou, setComecou] = useState(false); // a vitrine já apareceu na tela uma vez
  const raizRef = useRef<HTMLDivElement>(null);
  const abasRef = useRef<(HTMLButtonElement | null)[]>([]);
  const toqueRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const raiz = raizRef.current;
    if (!raiz) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        setEmTela(e.isIntersecting);
        if (e.isIntersecting) setComecou(true);
      },
      { threshold: 0.35 }
    );
    obs.observe(raiz);
    return () => obs.disconnect();
  }, []);

  if (!total) return null;
  const p = PROJETOS_OFERTA[ativo];
  const proximo = (passo: number) => (ativo + passo + total) % total;

  const escolher = (i: number, focar = false) => {
    setAtivo(i);
    setVolta((v) => v + 1);
    setComecou(true);
    if (focar) abasRef.current[i]?.focus();
  };

  const teclas = (e: KeyboardEvent) => {
    const passo = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!passo) return;
    e.preventDefault();
    escolher(proximo(passo), true);
  };

  // arrastar o print para o lado (celular) troca de projeto
  const tocou = (e: TouchEvent) => {
    toqueRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const soltou = (e: TouchEvent) => {
    const inicio = toqueRef.current;
    toqueRef.current = null;
    if (!inicio) return;
    const dx = e.changedTouches[0].clientX - inicio.x;
    const dy = e.changedTouches[0].clientY - inicio.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) escolher(proximo(dx < 0 ? 1 : -1));
  };

  const abrir = () => registrarCliqueProjeto(p.id);

  return (
    <Secao titulo="Projetos que já fizemos" subtitulo="Sites e sistemas no ar, usados por clientes de verdade.">
      <div
        ref={raizRef}
        data-em-tela={emTela}
        style={{ "--projetos-tempo": `${TEMPO_MS}ms` } as CSSProperties}
        className="projetos grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-center md:gap-10"
      >
        {/* Janela com o print do projeto ativo */}
        <div
          id="projetos-vitrine"
          role="tabpanel"
          aria-labelledby={`projetos-aba-${p.id}`}
          className="overflow-hidden rounded-2xl border border-border bg-card md:order-2"
        >
          <div className="flex items-center gap-3 border-b border-border/70 px-3 py-2 sm:px-4">
            <span className="flex shrink-0 gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </span>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={abrir}
              className="mx-auto flex min-w-0 items-center gap-1.5 rounded-md bg-white/5 px-3 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <span className="truncate">{dominio(p.url)}</span>
              <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden />
              <span className="sr-only">(abre o site {p.titulo} em nova aba)</span>
            </a>
            <span className="w-[42px] shrink-0" aria-hidden />
          </div>
          {/* mesmo formato dos prints (1400x675); um clique abre o site, arrastar troca de projeto */}
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={abrir}
            onTouchStart={tocou}
            onTouchEnd={soltou}
            tabIndex={-1}
            aria-hidden
            className="relative block aspect-[1400/675] bg-background"
          >
            {PROJETOS_OFERTA.map((q, i) => (
              <img
                key={q.id}
                src={q.imagem}
                alt=""
                loading="lazy"
                draggable={false}
                className={`projetos-print absolute inset-0 h-full w-full object-cover object-top ${
                  i === ativo ? (comecou ? "projetos-print-ativo" : "projetos-print-inicio") : ""
                }`}
              />
            ))}
          </a>
        </div>

        {/* Lista dos nomes: a linha ao lado do ativo enche e passa para o próximo */}
        <div className="md:order-1">
          <div role="tablist" aria-label="Projetos" aria-orientation="vertical" onKeyDown={teclas} className="flex flex-col">
            {PROJETOS_OFERTA.map((q, i) => {
              const selecionado = i === ativo;
              return (
                <button
                  key={q.id}
                  ref={(el) => (abasRef.current[i] = el)}
                  type="button"
                  role="tab"
                  id={`projetos-aba-${q.id}`}
                  aria-selected={selecionado}
                  aria-controls="projetos-vitrine"
                  tabIndex={selecionado ? 0 : -1}
                  onClick={() => escolher(i)}
                  className={`relative py-2.5 pl-5 text-left font-manrope text-base font-semibold transition-colors duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 md:py-3 md:text-lg ${
                    selecionado ? "text-foreground" : "text-muted-foreground/70 hover:text-foreground"
                  }`}
                >
                  <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-border" />
                  {selecionado && (
                    <span
                      key={`${ativo}-${volta}`}
                      aria-hidden
                      className="projetos-progresso absolute inset-y-0 left-0 w-0.5"
                      onAnimationEnd={() => setAtivo(proximo(1))}
                    />
                  )}
                  {q.titulo}
                </button>
              );
            })}
          </div>
          <Link
            to="/portfolio"
            className="ml-5 mt-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Ver todos os projetos <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </Secao>
  );
};

export default ProjetosFeitos;

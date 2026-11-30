import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Clock, Globe, Lock, Monitor, Navigation, Phone, Search, Smartphone, type LucideIcon } from "lucide-react";
import siteWeb from "@/assets/vitrine-helena-web.webp";
import siteCelular from "@/assets/vitrine-helena-cel.webp";
import foto1 from "@/assets/vitrine-helena-foto1.webp";
import foto2 from "@/assets/vitrine-helena-foto2.webp";
import foto3 from "@/assets/vitrine-helena-foto3.webp";

/**
 * Prova visual do topo da oferta, com o exemplo fictício do vídeo (Dra. Helena
 * Prado, dermatologista): a busca no Google com o Perfil completo, e o site no
 * computador e no celular. O site de exemplo foi montado como página de verdade
 * (fotos geradas por IA) e fotografado com o Playwright. Sem nota ou avaliação
 * inventada; identificado como exemplo na legenda.
 *
 * As três peças giram numa órbita inclinada:
 * - ao abrir a página, entram em espiral a partir do centro;
 * - a cada AVANCO_MS a órbita gira 120° e a próxima peça vem para a frente
 *   (as de trás ficam menores, viradas para o centro e apagadas);
 * - o mouse inclina a cena: a peça da frente se mexe mais que as de trás;
 * - os botões embaixo (ou um clique numa peça de trás) trazem a peça para a frente.
 * O giro automático para quando a pessoa escolhe uma peça, com o mouse em cima,
 * fora da tela ou com "reduzir movimento" ligado. Estilos em index.css, prefixo "vitrine-".
 */

const AVANCO_MS = 4200; // tempo de cada peça na frente (duração da barrinha de progresso)
const GIRO_MS = 1300; // duração do giro entre uma peça e a próxima
const ENTRADA_MS = 1600; // duração da entrada em espiral
const INCLINACAO = (-9 * Math.PI) / 180; // inclinação da órbita
const LARGURA_BASE = 520; // largura do palco em que as peças aparecem no tamanho natural

// React 18 não conhece fetchPriority; em minúsculas o atributo vai direto para o HTML
const prioridadeAlta = { fetchpriority: "high" } as Record<string, string>;

const CartaoGoogle = () => (
  <div className="w-[300px] bg-[#202124] p-3.5 text-left" aria-hidden>
    <div className="mb-3 flex items-center gap-2 rounded-full bg-[#303134] px-3 py-1.5 text-xs text-white/85">
      <Search className="h-3 w-3 shrink-0 text-white/60" />
      <span className="truncate">dermatologista em botafogo</span>
    </div>
    <p className="text-sm font-semibold leading-tight text-white">Dra. Helena Prado · Dermatologia</p>
    <p className="mb-1.5 text-[11px] text-white/60">Dermatologista em Botafogo, Rio de Janeiro</p>
    <p className="mb-2.5 flex items-center gap-1 text-[11px]">
      <Clock className="h-3 w-3 text-white/50" />
      <span className="font-medium text-[#81c995]">Aberto</span>
      <span className="text-white/60">· Fecha às 18:00</span>
    </p>
    <div className="mb-2.5 grid grid-cols-3 gap-1.5">
      {[foto1, foto2, foto3].map((f) => (
        <img key={f} src={f} alt="" width={200} height={200} className="aspect-square w-full rounded-md object-cover" />
      ))}
    </div>
    <div className="grid grid-cols-3 gap-1.5">
      {[
        { icone: Globe, rotulo: "Site" },
        { icone: Navigation, rotulo: "Rotas" },
        { icone: Phone, rotulo: "Ligar" },
      ].map(({ icone: Icone, rotulo }) => (
        <div key={rotulo} className="flex items-center justify-center gap-1 rounded-full border border-white/15 py-1">
          <Icone className="h-3 w-3 text-[#8ab4f8]" />
          <span className="text-[11px] text-[#8ab4f8]">{rotulo}</span>
        </div>
      ))}
    </div>
  </div>
);

const SiteComputador = () => (
  <div className="w-[440px] bg-[#1c1c21]">
    <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2" aria-hidden>
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
      <div className="ml-2 flex flex-1 items-center gap-1.5 truncate rounded-md bg-white/5 px-2 py-1 text-[10px] text-white/50">
        <Lock className="h-2.5 w-2.5 shrink-0" />
        drahelenaprado.com.br
      </div>
    </div>
    <img
      src={siteWeb}
      alt="Site de exemplo de uma dermatologista, no computador"
      width={1200}
      height={750}
      className="block h-auto w-full"
      {...prioridadeAlta}
    />
  </div>
);

const SiteCelular = () => (
  <div className="w-[170px] border-[4px] border-[#26262c] bg-[#26262c]">
    <img
      src={siteCelular}
      alt="O mesmo site no celular"
      width={480}
      height={817}
      className="block h-auto w-full rounded-[1.05rem]"
      {...prioridadeAlta}
    />
  </div>
);

interface Peca {
  rotulo: string;
  icone: LucideIcon;
  /** Arredondamento da moldura (o véu que apaga a peça usa o mesmo). */
  raio: string;
  conteudo: ReactNode;
}

const PECAS: Peca[] = [
  { rotulo: "No Google", icone: Search, raio: "rounded-2xl", conteudo: <CartaoGoogle /> },
  { rotulo: "No computador", icone: Monitor, raio: "rounded-xl", conteudo: <SiteComputador /> },
  { rotulo: "No celular", icone: Smartphone, raio: "rounded-[1.4rem]", conteudo: <SiteCelular /> },
];

type Motor = { irPara: (i: number) => void; ponteiro: (x: number, y: number) => void };

const VitrineHero = () => {
  const palcoRef = useRef<HTMLDivElement>(null);
  const orbitaRef = useRef<SVGSVGElement>(null);
  const pecasRef = useRef<(HTMLDivElement | null)[]>([]);
  const veusRef = useRef<(HTMLDivElement | null)[]>([]);
  const brilhosRef = useRef<(HTMLDivElement | null)[]>([]);
  const motorRef = useRef<Motor | null>(null);

  const [frente, setFrente] = useState(0);
  const [volta, setVolta] = useState(0); // reinicia a barrinha de progresso a cada troca
  const [automatico, setAutomatico] = useState(true);
  const [emTela, setEmTela] = useState(true);

  // Motor da órbita: só roda (requestAnimationFrame) durante a entrada, os giros e o movimento do mouse
  useEffect(() => {
    const palco = palcoRef.current;
    if (!palco) return;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const passo = 360 / PECAS.length;
    const cosI = Math.cos(INCLINACAO);
    const senI = Math.sin(INCLINACAO);

    let largura = palco.clientWidth;
    let altura = palco.clientHeight;
    let teta = 0; // ângulo da órbita, em graus; a peça i fica em teta + i * passo (0° = na frente)
    let raio = reduzir ? 1 : 0; // 0 a 1: abre a órbita durante a entrada
    let entrada: { inicio: number; tetaFinal: number } | null = reduzir ? null : { inicio: performance.now() + 150, tetaFinal: 0 };
    let giro: { de: number; para: number; inicio: number; dur: number } | null = null;
    const ponteiro = { x: 0, y: 0, alvoX: 0, alvoY: 0 };
    let raf = 0;
    let ultimo = 0;
    let vivo = true;

    const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const freia = (t: number) => 1 - Math.pow(1 - t, 3);
    // no celular a órbita fica mais fechada; nas bordas do palco as peças somem num degradê (máscara no CSS)
    const fatorRaio = () => (largura < 480 ? 0.27 : 0.3);
    const elipse = orbitaRef.current?.querySelector("ellipse");

    const desenhar = () => {
      const k = Math.min(1, Math.max(0.7, largura / LARGURA_BASE));
      const rx = largura * fatorRaio() * raio;
      const ry = altura * 0.075 * raio;
      PECAS.forEach((_, i) => {
        const el = pecasRef.current[i];
        if (!el) return;
        const a = ((teta + i * passo) * Math.PI) / 180;
        const s = Math.sin(a);
        const c = Math.cos(a);
        const d = (c + 1) / 2; // profundidade: 1 na frente, 0 no fundo
        const x0 = rx * s;
        const y0 = ry * c;
        const x = x0 * cosI - y0 * senI + ponteiro.x * (6 + 16 * d);
        const y = x0 * senI + y0 * cosI + ponteiro.y * (4 + 10 * d);
        const escala = k * (0.62 + 0.38 * d) * (0.35 + 0.65 * raio);
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(900px) rotateY(${(-s * 22).toFixed(2)}deg) scale(${escala.toFixed(4)})`;
        el.style.zIndex = String(Math.round(d * 100));
        el.style.opacity = Math.min(1, raio * 1.6).toFixed(3);
        el.dataset.frente = d > 0.9 ? "true" : "false";
        const veu = veusRef.current[i];
        if (veu) veu.style.opacity = ((1 - d) * 0.55).toFixed(3);
        const brilho = brilhosRef.current[i];
        if (brilho) brilho.style.opacity = Math.pow(d, 4).toFixed(3);
      });
      const orbita = orbitaRef.current;
      if (orbita) {
        orbita.style.transform = `scale(${(0.2 + 0.8 * raio).toFixed(3)})`;
        orbita.style.opacity = raio.toFixed(3);
      }
    };

    const quadro = (agora: number) => {
      raf = 0;
      const dt = ultimo ? Math.min(agora - ultimo, 64) : 16.7;
      ultimo = agora;
      let continuar = false;

      if (entrada) {
        const t = Math.min(Math.max((agora - entrada.inicio) / ENTRADA_MS, 0), 1);
        raio = freia(t);
        teta = entrada.tetaFinal - 220 * (1 - freia(t)); // gira enquanto abre: espiral
        if (t < 1) continuar = true;
        else entrada = null;
      } else if (giro) {
        const t = giro.dur > 0 ? Math.min((agora - giro.inicio) / giro.dur, 1) : 1;
        teta = giro.de + (giro.para - giro.de) * suave(t);
        if (t < 1) continuar = true;
        else giro = null;
      }

      if (!reduzir) {
        const f = 1 - Math.exp(-dt / 160);
        ponteiro.x += (ponteiro.alvoX - ponteiro.x) * f;
        ponteiro.y += (ponteiro.alvoY - ponteiro.y) * f;
        if (Math.abs(ponteiro.alvoX - ponteiro.x) > 0.002 || Math.abs(ponteiro.alvoY - ponteiro.y) > 0.002) continuar = true;
      }

      desenhar();
      if (continuar && vivo) raf = requestAnimationFrame(quadro);
      else ultimo = 0;
    };

    const agendar = () => {
      if (vivo && !raf) raf = requestAnimationFrame(quadro);
    };

    motorRef.current = {
      irPara: (i) => {
        // menor caminho até deixar a peça i em 0°, a partir de onde a órbita está agora
        const delta = ((((-i * passo - teta) % 360) + 540) % 360) - 180;
        if (Math.abs(delta) < 0.01) return;
        if (entrada) {
          entrada = null;
          raio = 1;
        }
        giro = { de: teta, para: teta + delta, inicio: performance.now(), dur: reduzir ? 0 : GIRO_MS };
        agendar();
      },
      ponteiro: (x, y) => {
        if (reduzir) return;
        ponteiro.alvoX = x;
        ponteiro.alvoY = y;
        agendar();
      },
    };

    const medir = () => {
      largura = palco.clientWidth;
      altura = palco.clientHeight;
      // a órbita desenhada usa as mesmas medidas (em px) do caminho das peças
      orbitaRef.current?.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
      elipse?.setAttribute("cx", String(largura / 2));
      elipse?.setAttribute("cy", String(altura / 2));
      elipse?.setAttribute("rx", (largura * fatorRaio()).toFixed(1));
      elipse?.setAttribute("ry", (altura * 0.075).toFixed(1));
      elipse?.setAttribute("transform", `rotate(${((INCLINACAO * 180) / Math.PI).toFixed(2)} ${largura / 2} ${altura / 2})`);
      desenhar();
    };
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(medir);
    observador?.observe(palco);
    medir();
    agendar();

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      observador?.disconnect();
      motorRef.current = null;
    };
  }, []);

  // Pausa a flutuação e o giro automático quando a vitrine sai da tela
  useEffect(() => {
    const palco = palcoRef.current;
    if (!palco || typeof IntersectionObserver === "undefined") return;
    const observador = new IntersectionObserver(([entrada]) => setEmTela(entrada.isIntersecting), { threshold: 0.2 });
    observador.observe(palco);
    return () => observador.disconnect();
  }, []);

  const escolher = (i: number, manual: boolean) => {
    if (manual) setAutomatico(false);
    setFrente(i);
    setVolta((v) => v + 1);
    motorRef.current?.irPara(i);
  };

  const moverPonteiro = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = ((e.clientY - r.top) / r.height) * 2 - 1;
    motorRef.current?.ponteiro(Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)));
  };

  return (
    <figure
      className="vitrine relative mx-auto w-full max-w-[600px] select-none"
      data-em-tela={emTela ? "true" : "false"}
      onPointerMove={moverPonteiro}
      onPointerLeave={() => motorRef.current?.ponteiro(0, 0)}
    >
      <div className="absolute inset-x-0 -inset-y-6 rounded-full bg-primary/20 blur-3xl" aria-hidden />

      <div ref={palcoRef} className="vitrine-palco relative aspect-[4/3] w-full overflow-x-clip sm:aspect-[6/5]">
        {/* Sombra no chão e a órbita por onde as peças passam */}
        <div aria-hidden className="absolute bottom-[6%] left-1/2 h-[10%] w-[64%] -translate-x-1/2 rounded-[50%] bg-black/60 blur-2xl" />
        <svg
          ref={orbitaRef}
          aria-hidden
          className="vitrine-orbita absolute inset-0 h-full w-full"
          viewBox="0 0 600 500"
        >
          <defs>
            <linearGradient id="vitrine-orbita" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" style={{ stopColor: "hsl(var(--primary))", stopOpacity: 0.1 }} />
              <stop offset="0.5" style={{ stopColor: "hsl(var(--accent))", stopOpacity: 0.55 }} />
              <stop offset="1" style={{ stopColor: "hsl(var(--primary))", stopOpacity: 0.1 }} />
            </linearGradient>
          </defs>
          {/* medidas reais definidas pelo componente a partir do tamanho do palco */}
          <ellipse
            cx="300"
            cy="250"
            rx="180"
            ry="37.5"
            transform="rotate(-9 300 250)"
            fill="none"
            stroke="url(#vitrine-orbita)"
            strokeWidth="1.5"
            strokeDasharray="3 9"
          />
        </svg>

        {PECAS.map((peca, i) => (
          <div
            key={peca.rotulo}
            ref={(el) => (pecasRef.current[i] = el)}
            className="vitrine-peca absolute left-1/2 top-1/2"
            onClick={() => escolher(i, true)}
          >
            <div className="vitrine-flutua" style={{ "--atraso": `${-i * 2}s` } as CSSProperties}>
              <div ref={(el) => (brilhosRef.current[i] = el)} aria-hidden className="vitrine-brilho" />
              <div className={`relative overflow-hidden border border-white/10 shadow-2xl ${peca.raio}`}>
                {peca.conteudo}
                <div ref={(el) => (veusRef.current[i] = el)} aria-hidden className={`vitrine-veu ${peca.raio}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="relative mt-2 flex flex-wrap justify-center gap-1.5 sm:gap-2" aria-label="Escolha o que ver">
        {PECAS.map((peca, i) => {
          const Icone = peca.icone;
          const ativo = i === frente;
          return (
            <button
              key={peca.rotulo}
              type="button"
              aria-pressed={ativo}
              onClick={() => escolher(i, true)}
              className={`vitrine-pilula relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:px-3 ${
                ativo
                  ? "border-primary/50 bg-primary/15 text-foreground"
                  : "border-border/70 bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              <Icone className={`h-3.5 w-3.5 ${ativo ? "text-primary" : ""}`} aria-hidden />
              {peca.rotulo}
              {ativo && automatico && (
                <span
                  key={volta}
                  aria-hidden
                  className="vitrine-progresso"
                  style={{ animationDuration: `${AVANCO_MS}ms` }}
                  onAnimationEnd={() => escolher((frente + 1) % PECAS.length, false)}
                />
              )}
            </button>
          );
        })}
      </div>

      <figcaption className="relative mt-3 text-center text-xs text-muted-foreground">
        Exemplo do que você recebe: o site no computador e no celular, e o Perfil do Google completo
      </figcaption>
    </figure>
  );
};

export default VitrineHero;

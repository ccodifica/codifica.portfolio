import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { ESPACO, LETRAS, NOS, PARES, type Letra } from "./letrasElasticas";

/**
 * Título do topo de /presenca-no-google. A pergunta é uma faixa elástica: um "olhar" passa pelas letras, abre as
 * que estão perto dele e aperta as outras, sem mudar a largura da linha. Ele vai e volta sem parar, demora mais no
 * "você?" e, no computador, segue o mouse. As letras são desenhadas num canvas (letrasElasticas.ts); o texto de
 * verdade fica no h1, escondido, para o Google e para o leitor de tela.
 */

const PERGUNTA = "encontram você?";
const TOTAL = PERGUNTA.replace(" ", "").length;

// Medidas em milésimos do tamanho da letra
const SUBIDA = 790; // da linha de base ao alto do "ê"
const DESCIDA = 30;
const FOLGA = 10; // dos lados, para a borda das letras não ser cortada
const ENTRE_LETRAS = -8;

type Formato = { linhas: string[]; largura: number; entrelinha: number; forca: number; alcance: number };

const UMA_LINHA: Formato = { linhas: [PERGUNTA], largura: 6070, entrelinha: 0, forca: 1.08, alcance: 0.19 };
const DUAS_LINHAS: Formato = { linhas: PERGUNTA.split(" "), largura: 3520, entrelinha: 900, forca: 0.85, alcance: 0.18 };
const CELULAR = "(max-width: 639px)";

const COR_LONGE = [255, 255, 255];
const COR_PERTO = [146, 98, 255];

/** Valor entre as três larguras: s = 0 é a letra estreita, 1 é a larga */
const entre = (v: number[], s: number) => {
  const k = s > NOS[1] ? 1 : 0;
  return v[k] + ((v[k + 1] - v[k]) * (s - NOS[k])) / (NOS[k + 1] - NOS[k]);
};

// Mantém entre 0 e 1 com a quina arredondada, para a letra não começar nem parar de abrir de repente
const QUINA = 0.1;
const piso = (v: number) => (v <= -QUINA ? 0 : v >= QUINA ? v : (v + QUINA) ** 2 / (4 * QUINA));
const limitar = (v: number) => 1 - piso(1 - piso(v));

const suave = (v: number) => {
  const n = Math.max(0, Math.min(1, v));
  return n * n * (3 - 2 * n);
};

/** As linhas da pergunta, com a posição (0 a 1) de cada letra na frase inteira. O espaço fica com -1. */
const montar = (f: Formato) => {
  let n = 0;
  return f.linhas.map((texto, i) => {
    const cs = [...texto];
    const borda = (l: Letra, lado: (...v: number[]) => number) => l.pts.map((p) => lado(...p.filter((_, j) => j % 2 === 0)));
    const ultima = LETRAS[cs[cs.length - 1]];
    return {
      cs,
      u: cs.map((c) => (c === " " ? -1 : (n++ + 0.5) / TOTAL)),
      y: SUBIDA + i * f.entrelinha,
      // O espaço que a fonte deixa nas pontas sai da conta: a tinta encosta nas duas bordas
      sobraEsq: borda(LETRAS[cs[0]], Math.min),
      sobraDir: borda(ultima, Math.max).map((m, k) => ultima.av[k] - m),
    };
  });
};
type Linha = ReturnType<typeof montar>[number];

/** Abertura (s), posição (x) e proximidade do olhar (g) de cada letra, com a linha sempre na mesma largura */
const arrumar = (linha: Linha, f: Formato, foco: number, forca: number) => {
  const { cs, u } = linha;
  const fim = cs.length - 1;
  const g = u.map((v) => (v < 0 ? 0 : forca * Math.exp(-(((v - foco) / f.alcance) ** 2))));
  const s: number[] = new Array(cs.length);
  const x: number[] = new Array(cs.length);
  const medir = (base: number) => {
    for (let k = 0; k <= fim; k++) if (u[k] >= 0) s[k] = limitar(base + f.forca * g[k]);
    for (let k = 0; k <= fim; k++) if (u[k] < 0) s[k] = (s[k - 1] + s[k + 1]) / 2;
    let p = FOLGA - entre(linha.sobraEsq, s[0]);
    for (let k = 0; k <= fim; k++) {
      x[k] = p;
      p += entre(cs[k] === " " ? ESPACO : LETRAS[cs[k]].av, s[k]);
      if (k === fim) break;
      const par = PARES[cs[k] + cs[k + 1]];
      p += ENTRE_LETRAS + (par ? entre(par, (s[k] + s[k + 1]) / 2) : 0);
    }
    return p - entre(linha.sobraDir, s[fim]) + FOLGA;
  };
  // Procura a abertura de base que faz a linha ocupar exatamente a largura
  let a = -1.6;
  let b = 1.2;
  for (let k = 0; k < 26; k++) {
    const meio = (a + b) / 2;
    if (medir(meio) > f.largura) b = meio;
    else a = meio;
  }
  medir(a);
  return { s, x, g };
};

/** Desenha a letra na abertura s, entre as duas larguras vizinhas */
const tracar = (ctx: CanvasRenderingContext2D, l: Letra, s: number) => {
  const k = s > NOS[1] ? 1 : 0;
  const r = (s - NOS[k]) / (NOS[k + 1] - NOS[k]);
  const [p, q] = [l.pts[k], l.pts[k + 1]];
  let i = 0;
  const n = () => {
    const v = p[i] + (q[i] - p[i]) * r;
    i++;
    return v;
  };
  for (const o of l.ops) {
    if (o === "Z") ctx.closePath();
    else if (o === "M") ctx.moveTo(n(), n());
    else if (o === "L") ctx.lineTo(n(), n());
    else ctx.quadraticCurveTo(n(), n(), n(), n());
  }
};

const cor = (g: number) => {
  const t = suave((g - 0.26) / 0.28);
  return `rgb(${COR_LONGE.map((c, i) => Math.round(c + (COR_PERTO[i] - c) * t)).join(",")})`;
};

// Caminho do olhar: começa no "e", cruza a frase, demora no "você?" e volta
const VOLTA = 11; // segundos
const olhar = (t: number) => {
  const a = Math.PI + (2 * Math.PI * t) / VOLTA;
  return 0.46 + 0.385 * Math.cos(a - 0.6 * Math.sin(a)) + 0.02 * Math.sin(t * 2.1);
};
const FOCO_PARADO = 0.825; // "você?" aberto, para quem desligou as animações

/** Em que ponto da pergunta o olhar precisa estar para a letra aberta ficar embaixo do mouse */
const tabelaDoMouse = (linhas: Linha[], f: Formato) =>
  linhas.map((linha) => {
    const us = linha.u.filter((v) => v >= 0);
    const [ini, fim] = [us[0], us[us.length - 1]];
    return Array.from({ length: 25 }, (_, j) => {
      const foco = ini + ((fim - ini) * j) / 24;
      const { s, x } = arrumar(linha, f, foco, 1);
      const meios = linha.cs.flatMap((c, k) => (c === " " ? [] : [x[k] + entre(LETRAS[c].av, s[k]) / 2]));
      const k = Math.min(Math.floor((foco - ini) * TOTAL + 1e-6), meios.length - 2);
      return { foco, x: meios[k] + (meios[k + 1] - meios[k]) * ((foco - us[k]) * TOTAL) };
    });
  });

const TituloElastico = ({ className = "" }: { className?: string }) => {
  const [celular, setCelular] = useState(() => window.matchMedia(CELULAR).matches);
  const formato = celular ? DUAS_LINHAS : UMA_LINHA;
  const alto = SUBIDA + formato.entrelinha * (formato.linhas.length - 1) + DESCIDA;
  const linhas = useMemo(() => montar(formato), [formato]);
  const tabela = useMemo(() => tabelaDoMouse(linhas, formato), [linhas, formato]);
  const tela = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ quando: -1e9, foco: 0 });

  useEffect(() => {
    const mq = window.matchMedia(CELULAR);
    const mudou = () => setCelular(mq.matches);
    mq.addEventListener("change", mudou);
    return () => mq.removeEventListener("change", mudou);
  }, []);

  useLayoutEffect(() => {
    const el = tela.current;
    const ctx = el.getContext("2d");
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const altoContraste = window.matchMedia("(forced-colors: active)").matches;
    let foco = parado ? FOCO_PARADO : olhar(0);
    let forca = parado ? 1 : 0;

    const pintar = () => {
      const e = el.width / formato.largura;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      for (const linha of linhas) {
        const { s, x, g } = arrumar(linha, formato, foco, forca);
        linha.cs.forEach((c, k) => {
          if (c === " ") return;
          ctx.setTransform(e, 0, 0, e, x[k] * e, linha.y * e);
          ctx.beginPath();
          tracar(ctx, LETRAS[c], s[k]);
          ctx.fillStyle = altoContraste ? "CanvasText" : cor(g[k]);
          ctx.fill();
        });
      }
    };

    // Um ponto do desenho para cada ponto da tela, para ficar nítido em qualquer tamanho e zoom
    const ajustar = () => {
      el.width = Math.round(el.clientWidth * window.devicePixelRatio);
      el.height = Math.round((el.width * alto) / formato.largura);
      pintar();
    };
    ajustar();
    const tamanho = new ResizeObserver(ajustar);
    tamanho.observe(el);
    if (parado) return () => tamanho.disconnect();

    let id = 0;
    let antes = 0;
    let t = 0;
    let vel = 0;
    const passo = (agora: number) => {
      const dt = Math.min(0.05, (agora - antes) / 1000);
      antes = agora;
      t += dt;
      // O olhar vai até o alvo como uma mola, sem tranco. Mouse parado em cima não trava o movimento: depois de
      // um instante o olhar volta a andar sozinho.
      const noMouse = agora - mouse.current.quando < 1400;
      const mola = noMouse ? 6.5 : 3.5;
      vel += (mola * mola * ((noMouse ? mouse.current.foco : olhar(t)) - foco) - 2 * mola * vel) * dt;
      foco += vel * dt;
      forca = suave(t / 1.1);
      pintar();
      id = requestAnimationFrame(passo);
    };
    // Fora da tela a animação para, para não gastar bateria
    const naTela = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(id);
      if (!e.isIntersecting) return;
      antes = performance.now();
      id = requestAnimationFrame(passo);
    });
    naTela.observe(el);
    return () => {
      tamanho.disconnect();
      naTela.disconnect();
      cancelAnimationFrame(id);
    };
  }, [linhas, formato, alto]);

  const aoMoverMouse = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = tela.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * formato.largura;
    const linha = Math.max(0, Math.min(tabela.length - 1, Math.floor(((e.clientY - r.top) / r.height) * tabela.length)));
    const pontos = tabela[linha];
    const k = Math.max(1, pontos.findIndex((p) => p.x >= x));
    const [a, b] = x > pontos[24].x ? [pontos[23], pontos[24]] : [pontos[k - 1], pontos[k]];
    const r2 = Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x)));
    mouse.current = { quando: performance.now(), foco: a.foco + (b.foco - a.foco) * r2 };
  };

  return (
    <h1 onPointerMove={aoMoverMouse} className={`titulo-elastico ${className}`}>
      <span className="titulo-elastico-frase">
        Quando procuram <span className="titulo-elastico-quebra">seu serviço no Google,</span>
      </span>{" "}
      <span className="sr-only">{PERGUNTA}</span>
      <canvas
        ref={tela}
        aria-hidden
        className="titulo-elastico-pergunta"
        style={{ aspectRatio: `${formato.largura} / ${alto}` }}
      />
    </h1>
  );
};

export default TituloElastico;

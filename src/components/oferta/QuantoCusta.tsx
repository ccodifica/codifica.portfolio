import type { ReactNode } from "react";
import {
  BadgeCheck,
  BarChart3,
  Check,
  ChevronDown,
  ChevronUp,
  EyeOff,
  Globe,
  Images,
  MapPin,
  Megaphone,
  PenLine,
  Search,
  Server,
  Smartphone,
  X,
  type LucideIcon,
} from "lucide-react";
import { PopoverClose } from "@radix-ui/react-popover";
import logoAsaas from "@/assets/logo-asaas.webp";
import BotaoAgua from "@/components/BotaoAgua";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BotaoWhatsapp, Secao, SeloBlackFriday } from "@/components/oferta/Base";
import { registrar } from "@/lib/metricas";
import {
  HORARIO,
  INCLUI_IMPLANTACAO,
  INCLUI_MENSALIDADE,
  NAO_INCLUI,
  NAO_INCLUI_MANUTENCAO,
  OFERTA,
  PRAZO_SITE,
  SEM_MANUTENCAO,
  brl,
  precoAtual,
  tabelaCartao,
} from "@/config/oferta";

/**
 * Seção "Quanto custa" da página do produto: os dois planos lado a lado (site e
 * manutenção), com as linhas alinhadas entre eles (CSS subgrid) e o que não está
 * incluso fechado dentro de cada plano. Estilos dos cartões em index.css ("plano-").
 *
 * Tudo vem de config/oferta.ts: preços (com e sem Black Friday), parcelas do cartão
 * (mesma tabela do checkout) e as listas do que inclui e do que fica de fora.
 * Regras que valem aqui:
 * - sem preço "de/por" riscado: o preço normal ainda não foi praticado;
 * - garantia de 7 dias, contrato, recibo/nota fiscal e pagamento pelo Asaas são os
 *   mesmos do checkout e do contrato (não prometer nada além disso).
 */

const P = precoAtual();
const PARCELAS = tabelaCartao(P.cartao);
const SEM_JUROS = PARCELAS[OFERTA.parcelasSemJuros - 1];

/** 499.9 -> { inteiro: "499", centavos: ",90" }; 597 -> { inteiro: "597", centavos: "" } */
const partesDoPreco = (v: number) => {
  const [inteiro, centavos] = v
    .toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })
    .split(",");
  return { inteiro, centavos: centavos ? `,${centavos}` : "" };
};
// Ícone de cada item das listas pelo assunto (as listas ficam em config/oferta.ts).
// A ordem importa: "hospedagem" vem antes de "domínio" por causa de "renovação do domínio".
const ICONES: [RegExp, LucideIcon][] = [
  [/publica[çc][õo]es/i, Megaphone], // "publicações" (e não "o que você já publica")
  [/ajuste/i, PenLine],
  [/relat[óo]rio/i, BarChart3],
  [/hospedagem/i, Server],
  [/cancele/i, BadgeCheck],
  [/site de uma p[áa]gina/i, Smartphone],
  [/textos e fotos/i, Images],
  [/perfil da empresa/i, MapPin],
  [/\bseo\b/i, Search],
  [/dom[íi]nio/i, Globe],
];
const iconeDo = (texto: string) => ICONES.find(([re]) => re.test(texto))?.[1] ?? Check;


const Rotulo = ({ children }: { children: string }) => (
  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{children}</p>
);

/** Preço grande com o "R$" e os centavos menores ao lado (ex.: R$ 499,90). */
const Preco = ({ valor, sufixo, grande = true }: { valor: number; sufixo: string; grande?: boolean }) => {
  const { inteiro, centavos } = partesDoPreco(valor);
  return (
    <p className="flex flex-wrap items-end gap-x-2 gap-y-1">
      <span className="flex items-start leading-none">
        {/* leitor de tela lê o valor inteiro ("R$ 499,90"); as partes visuais ficam ocultas para ele */}
        <span className="sr-only">{brl(valor)}</span>
        <span aria-hidden className={`font-semibold text-muted-foreground ${grande ? "mt-1 text-lg" : "mt-0.5 text-base"}`}>
          R$
        </span>
        <span
          aria-hidden
          className={`ml-1 font-manrope font-extrabold tracking-tight text-foreground tabular-nums ${
            grande ? "text-5xl" : "text-4xl"
          }`}
        >
          {inteiro}
        </span>
        {centavos && (
          <span
            aria-hidden
            className={`ml-0.5 font-manrope font-bold tracking-tight text-foreground/90 tabular-nums ${
              grande ? "mt-1 text-2xl" : "mt-0.5 text-xl"
            }`}
          >
            {centavos}
          </span>
        )}
      </span>
      <span className="pb-0.5 text-sm text-muted-foreground">{sufixo}</span>
    </p>
  );
};

const ListaComIcones = ({ itens }: { itens: string[] }) => (
  <ul className="space-y-3">
    {itens.map((item) => {
      const Icone = iconeDo(item);
      return (
        <li key={item} className="flex gap-2.5">
          <span className="mt-px grid h-6 w-6 shrink-0 place-items-center rounded-md border border-primary/20 bg-primary/10 text-primary">
            <Icone className="h-3 w-3" aria-hidden />
          </span>
          <span className="text-sm leading-relaxed text-foreground/90">{item}</span>
        </li>
      );
    })}
  </ul>
);

/** Tabela das parcelas no cartão (a mesma conta do checkout). */
const TabelaParcelas = () => (
  <Popover>
    <PopoverTrigger className="group/parcelas mt-2 inline-flex w-fit items-center gap-1 rounded-md text-xs font-semibold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
      Ver todas as parcelas
      <ChevronDown
        className="h-3.5 w-3.5 transition-transform duration-200 group-data-[state=open]/parcelas:rotate-180"
        aria-hidden
      />
    </PopoverTrigger>
    <PopoverContent align="start" className="w-[17.5rem] overflow-hidden rounded-xl p-0">
      <div className="border-b border-border px-4 py-3">
        <p className="text-sm font-semibold text-foreground">Parcelas no cartão</p>
        <p className="text-xs text-muted-foreground">
          Até {OFERTA.parcelasSemJuros}x sem juros, no total de {brl(P.cartao)}
        </p>
      </div>
      <table className="w-full text-sm tabular-nums">
        <caption className="sr-only">Valor de cada parcela no cartão</caption>
        <tbody>
          {PARCELAS.map((opcao) => (
            <tr key={opcao.parcelas} className="border-b border-border/50 last:border-0">
              <th scope="row" className="px-4 py-1.5 text-left font-medium text-muted-foreground">
                {opcao.parcelas}x
              </th>
              <td className="py-1.5 font-semibold text-foreground">{brl(opcao.valorParcela)}</td>
              <td className="px-4 py-1.5 text-right text-xs">
                {opcao.semJuros ? (
                  <span className="font-semibold text-emerald-400">sem juros</span>
                ) : (
                  <span className="text-muted-foreground">total {brl(opcao.total)}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </PopoverContent>
  </Popover>
);

/**
 * "O que não está incluso" no pé de cada plano: abre uma janelinha por cima (o cartão não estica).
 * Abre para cima, porque o gatilho fica no fim do cartão; se não couber, a janela vira para baixo.
 */
const ForaDoPlano = ({ plano, itens, nota }: { plano: string; itens: string[]; nota: string }) => (
  <Popover>
    <PopoverTrigger className="group/fora flex w-full items-center justify-between rounded-md py-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 data-[state=open]:text-foreground">
      <span className="inline-flex items-center gap-2">
        <EyeOff className="h-4 w-4" aria-hidden />
        O que não está incluso
      </span>
      <ChevronUp
        className="h-4 w-4 transition-transform duration-200 group-data-[state=open]/fora:rotate-180"
        aria-hidden
      />
    </PopoverTrigger>
    <PopoverContent
      side="top"
      align="start"
      sideOffset={10}
      collisionPadding={16}
      className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl p-0 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-foreground">O que não está incluso</p>
          <p className="text-xs text-muted-foreground">{plano}</p>
        </div>
        <PopoverClose
          aria-label="Fechar"
          className="-mr-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <X className="h-4 w-4" aria-hidden />
        </PopoverClose>
      </div>
      <ul className="space-y-2.5 px-4 py-4">
        {itens.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-foreground/85">
            <span className="mt-[3px] grid h-4 w-4 shrink-0 place-items-center rounded-full border border-border bg-muted/60 text-muted-foreground">
              <X className="h-2.5 w-2.5" aria-hidden />
            </span>
            {item}
          </li>
        ))}
      </ul>
      <p className="border-t border-border bg-background/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">{nota}</p>
    </PopoverContent>
  </Popover>
);

/**
 * Cartão de um plano. Os seis filhos viram as seis linhas compartilhadas com o
 * outro plano: selo da Black Friday, cabeçalho, preço, botão, o que inclui e o que
 * fica de fora. Quando um plano não tem selo, a linha fica vazia com a mesma altura,
 * e os títulos continuam alinhados.
 */
const Plano = ({ principal = false, children }: { principal?: boolean; children: ReactNode }) => (
  <article
    data-promo={principal && P.promo ? "true" : "false"}
    className={`plano row-span-6 grid grid-rows-subgrid gap-y-0 rounded-3xl px-6 pt-6 sm:px-7 sm:pt-7 ${
      principal ? "plano-principal" : "plano-secundario mt-6 md:mt-0"
    }`}
  >
    {children}
  </article>
);

const PlanoSite = () => (
  <Plano principal>
    <div>
      {P.promo && (
        <div className="pb-3.5">
          <SeloBlackFriday />
        </div>
      )}
    </div>

    <header className="pb-5">
      <h3 className="font-manrope text-xl font-bold text-foreground">Site + Perfil do Google</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Site completo em até {PRAZO_SITE}, com o 1º mês de manutenção incluso.
      </p>
    </header>

    <div className="border-t border-border/70 py-5">
      <Preco valor={P.pix} sufixo="no Pix ou boleto" />
      <p className="mt-2.5 text-sm text-muted-foreground">
        ou {brl(P.cartao)} no cartão, em{" "}
        <strong className="font-semibold text-foreground">
          {OFERTA.parcelasSemJuros}x de {brl(SEM_JUROS.valorParcela)} sem juros
        </strong>
      </p>
      <TabelaParcelas />
    </div>

    <div className="pb-6">
      {/* Mesmo botão com água do topo do site, na versão de largura toda */}
      <BotaoAgua
        variante="plano"
        to="/comecar"
        rotulo="Quero minha prévia grátis"
        onClick={() => registrar("clique_comecar", "quanto_custa")}
      />
      <p className="mt-2 text-center text-xs text-muted-foreground">Você só paga se aprovar a prévia.</p>
    </div>

    <div className="border-t border-border/70 pb-4 pt-5">
      <Rotulo>O que está incluso</Rotulo>
      <div className="mt-4">
        <ListaComIcones itens={INCLUI_IMPLANTACAO} />
      </div>
    </div>

    <div className="border-t border-border/70 pb-2">
      <ForaDoPlano
        plano="Site + Perfil do Google"
        itens={NAO_INCLUI}
        nota="Esses serviços podem ser contratados à parte, mediante novo orçamento."
      />
    </div>
  </Plano>
);

const PlanoManutencao = () => (
  <Plano>
    <div aria-hidden />

    <header className="pb-5">
      <h3 className="font-manrope text-xl font-bold text-foreground">Manutenção mensal</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Cuidamos do site e do seu Perfil do Google todo mês.
      </p>
    </header>

    <div className="border-t border-border/70 py-5">
      <Preco valor={OFERTA.mensalidade} sufixo="por mês, a partir do 2º mês" grande={false} />
    </div>

    <div className="pb-6">
      <BotaoWhatsapp
        variante="marca"
        mensagem="Oi! Tenho uma dúvida sobre a manutenção mensal do site."
        className="h-11 w-full px-4 text-[15px]"
      >
        Tirar dúvida no WhatsApp
      </BotaoWhatsapp>
      <p className="mt-2 text-center text-xs text-muted-foreground">Atendimento {HORARIO.texto}.</p>
    </div>

    <div className="border-t border-border/70 pb-4 pt-5">
      <Rotulo>O que a manutenção cobre</Rotulo>
      <div className="mt-4">
        <ListaComIcones itens={INCLUI_MENSALIDADE} />
      </div>
    </div>

    <div className="border-t border-border/70 pb-2">
      <ForaDoPlano plano="Manutenção mensal" itens={NAO_INCLUI_MANUTENCAO} nota={SEM_MANUTENCAO} />
    </div>
  </Plano>
);

/** Embaixo dos planos, uma linha só: quem gera os pagamentos (o mesmo do checkout). */
const PagamentoSeguro = () => (
  <div className="mt-6 flex justify-center">
    <p className="inline-flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card/40 py-1.5 pl-1.5 pr-4 text-sm text-muted-foreground sm:rounded-full">
      <img src={logoAsaas} alt="" width={72} height={72} className="h-6 w-6 rounded-md" />
      <span>
        Pagamentos gerados com segurança pelo <strong className="font-semibold text-foreground">Asaas</strong>
      </span>
    </p>
  </div>
);

const QuantoCusta = () => (
  <Secao titulo="Quanto custa" subtitulo="Preço fechado, sem surpresa. Você só paga depois de aprovar a prévia.">
    <div className="grid md:grid-cols-2 md:gap-x-6">
      <PlanoSite />
      <PlanoManutencao />
    </div>
    <PagamentoSeguro />
  </Secao>
);

export default QuantoCusta;

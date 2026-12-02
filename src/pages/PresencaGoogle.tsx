import { Link } from "react-router-dom";
import { Search, Smartphone, Star } from "lucide-react";
import BotaoAgua from "@/components/BotaoAgua";
import { PaginaOferta, Secao, Cartao, BotaoWhatsapp, SeloBlackFriday } from "@/components/oferta/Base";
import Equipe from "@/components/oferta/Equipe";
import TituloElastico from "@/components/oferta/TituloElastico";
import { registrar } from "@/lib/metricas";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PERGUNTAS, LINHA_RISCO, PRAZO_PREVIA, brl, precoAtual } from "@/config/oferta";
import QuantoCusta from "@/components/oferta/QuantoCusta";

const P = precoAtual();

// As 4 dúvidas que mais travam a decisão; o resto fica em /como-funciona
const PERGUNTAS_LANDING = [0, 1, 2, 3].map((i) => PERGUNTAS[i]);
import ProjetosFeitos from "@/components/oferta/ProjetosFeitos";

const PROBLEMAS = [
  { icone: Search, texto: "Procuram o seu serviço no Google e encontram o concorrente." },
  { icone: Star, texto: "Seu perfil no Maps está sem fotos, sem horário ou com avaliações sem resposta." },
  { icone: Smartphone, texto: "Quem acha você no Instagram não tem um link simples para ver tudo e chamar no WhatsApp." },
];

const PresencaGoogle = () => (
  <PaginaOferta evento="visita_oferta">
    {/* Topo: tudo no centro, sem imagem ao lado */}
    <Secao className="pt-8 text-center md:pb-20 md:pt-14">
      {P.promo && (
        <p className="mb-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-amber-400/60 bg-amber-400/10 py-1.5 pl-1.5 pr-4 text-sm shadow-[0_0_24px_rgba(251,191,36,0.15)]">
          <SeloBlackFriday />
          <span className="text-amber-100">
            Site + Perfil do Google por <strong className="text-amber-300">{brl(P.pix)} no Pix</strong> até {P.ate}
          </span>
        </p>
      )}
      <TituloElastico className="mb-8 md:mb-12" />
      <p className="mx-auto mb-9 max-w-2xl text-balance text-lg text-muted-foreground md:text-xl">
        A Codifica monta o seu site, completa o seu Perfil do Google e cuida dos dois todo mês. Você vê uma prévia antes
        de pagar qualquer coisa.
      </p>
      <div className="flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
        <BotaoAgua
          variante="destaque"
          to="/comecar"
          rotulo="Quero ver a prévia do meu site"
          onClick={() => registrar("clique_comecar")}
        />
        <Link
          to="/como-funciona"
          className="inline-flex h-12 items-center justify-center rounded-full border border-border px-6 text-[15px] font-semibold text-foreground/90 transition-colors duration-300 hover:border-foreground/30 hover:bg-foreground/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          Como funciona
        </Link>
      </div>
      <p className="mx-auto mt-5 max-w-[30rem] text-balance text-sm text-muted-foreground">{LINHA_RISCO}</p>
    </Secao>

    {/* Problema */}
    <Secao titulo="Isso acontece com o seu negócio?">
      <div className="grid md:grid-cols-3 gap-4">
        {PROBLEMAS.map(({ icone: Icone, texto }) => (
          <Cartao key={texto} className="p-5 md:p-6">
            <Icone className="w-6 h-6 text-primary mb-3" aria-hidden />
            <p className="text-foreground/90">{texto}</p>
          </Cartao>
        ))}
      </div>
    </Secao>

    {/* Preço (o que fica de fora está dentro de cada plano, fechado) */}
    <QuantoCusta />

    <ProjetosFeitos />

    <Equipe />

    {/* Dúvidas mais comuns */}
    <Secao titulo="Dúvidas comuns">
      <Accordion type="single" collapsible className="w-full">
        {PERGUNTAS_LANDING.map(({ p, r }) => (
          <AccordionItem key={p} value={p}>
            <AccordionTrigger className="text-left text-base md:text-lg">{p}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground text-base">{r}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Link to="/como-funciona" className="inline-block mt-4 text-primary hover:underline">
        Ver o passo a passo completo e todas as perguntas
      </Link>
    </Secao>

    {/* Chamada final */}
    <Secao>
      <Cartao className="text-center border-primary/40">
        <h2 className="text-2xl md:text-3xl font-bold mb-3">Veja o seu site antes de decidir</h2>
        <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
          Leva 2 minutos. Em até {PRAZO_PREVIA} você recebe a prévia no WhatsApp, sem
          compromisso.
        </p>
        {/* Os mesmos dois botões dos planos: o com água (principal) e o do WhatsApp com o logo */}
        <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <BotaoAgua variante="destaque" to="/comecar" rotulo="Quero minha prévia" onClick={() => registrar("clique_comecar")} />
          <BotaoWhatsapp
            variante="marca"
            mensagem="Oi! Vi a página de site + Perfil do Google da Codifica e queria tirar uma dúvida."
            className="h-12 px-6 text-[15px]"
          />
        </div>
        <p className="text-sm text-muted-foreground mt-4">{LINHA_RISCO}</p>
      </Cartao>
    </Secao>
  </PaginaOferta>
);

export default PresencaGoogle;

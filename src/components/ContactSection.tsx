import { FormEvent, useEffect, useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Clock, MapPin } from "lucide-react";
import { ENDERECO, HORARIO, WHATSAPP_TEXTO, linkWhatsapp } from "@/config/oferta";
import { AguaBotao } from "@/components/BotaoAgua";
import { Textarea } from "@/components/ui/textarea";
import { registrar } from "@/lib/metricas";

// WhatsApp SVG Icon Component
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.525 3.687" />
  </svg>
);

const ASSUNTOS = [
  { id: "duvida", rotulo: "Tirar uma dúvida", abertura: "Queria tirar uma dúvida." },
  { id: "sistema", rotulo: "Sistema sob medida", abertura: "Queria conversar sobre um sistema sob medida." },
  { id: "outro", rotulo: "Outro assunto", abertura: "Queria falar com a Codifica." },
] as const;

const HORARIO_HORAS = `das ${HORARIO.inicio}h às ${HORARIO.fim}h`;

/** Se agora, no horário de São Paulo, é dia útil dentro do horário de atendimento (feriados não contam). */
const atendendoAgora = () => {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const dia = partes.find((p) => p.type === "weekday")?.value ?? "";
  const hora = Number(partes.find((p) => p.type === "hour")?.value);
  return !["Sat", "Sun"].includes(dia) && hora >= HORARIO.inicio && hora < HORARIO.fim;
};

/** Ícone de cada contato: quadradinho com a cor do assunto (roxo do site ou verde do WhatsApp). */
const IconeContato = ({ children, verde = false }: { children: ReactNode; verde?: boolean }) => (
  <span
    aria-hidden
    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
      verde ? "border-[#25D366]/25 bg-[#25D366]/10 text-[#25D366]" : "border-primary/25 bg-primary/10 text-primary"
    }`}
  >
    {children}
  </span>
);

const Rotulo = ({ children }: { children: ReactNode }) => (
  <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">{children}</span>
);

/**
 * "Fale conosco": tudo vai para o WhatsApp, com a mensagem já escrita.
 * O mapa (em tom escuro, index.css "mapa-escuro") ocupa a faixa de ponta a ponta e serve de fundo:
 * - no computador, o pino fica à esquerda e um cartão translúcido flutua à direita com a mensagem
 *   e os contatos. O mapa vai além da tela à esquerda (160% da largura, alinhado à direita), o que
 *   põe o pino, que fica no centro do mapa, a 20% da largura;
 * - no celular, o mapa é uma faixa em cima (pino no centro) e o cartão vem logo abaixo.
 * O mapa não reage ao toque/mouse (não prende a rolagem); o endereço no cartão abre o Google Maps.
 * Os créditos do Google, no canto de baixo à direita do mapa, ficam sempre visíveis.
 * Sem campo de nome: o WhatsApp já mostra quem é. E-mail é canal frio; a conversa é no WhatsApp.
 */
const ContactSection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [assunto, setAssunto] = useState<(typeof ASSUNTOS)[number]["id"]>("duvida");
  const [descricao, setDescricao] = useState("");
  const [aberto, setAberto] = useState(atendendoAgora);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setIsVisible(true), { threshold: 0.1 });
    const section = document.getElementById("contact");
    if (section) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // o selo "Atendendo agora" acompanha o relógio
  useEffect(() => {
    const id = window.setInterval(() => setAberto(atendendoAgora()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const mensagem = () => {
    const a = ASSUNTOS.find((x) => x.id === assunto)!;
    return `Olá! ${a.abertura}${descricao.trim() ? `\n\n${descricao.trim()}` : ""}`;
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    registrar("clique_whatsapp", `contato_${assunto}`);
    window.open(linkWhatsapp(mensagem()), "_blank", "noopener");
  };

  const aparece = (atraso = "") =>
    `transition-all duration-1000 ${atraso} ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`;

  return (
    <section id="contact" className="scroll-mt-20 bg-background pt-24">
      <div className="container mx-auto max-w-6xl px-4">
        <div className={`mb-12 text-center ${aparece()}`}>
          <h2 className="hero-text mb-4 font-bold">Fale conosco</h2>
          <p className="mx-auto max-w-3xl text-balance text-xl text-muted-foreground">
            Tem uma dúvida ou precisa de um sistema sob medida? Fale direto com quem desenvolve, pelo WhatsApp.
          </p>
        </div>
      </div>

      {/* Faixa do mapa, de ponta a ponta */}
      <div className="relative">
        <div aria-hidden className="absolute inset-x-0 top-0 h-[300px] overflow-hidden md:inset-y-0 md:h-auto">
          <iframe
            title="Mapa: endereço da Codifica"
            src={ENDERECO.mapa}
            tabIndex={-1}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="mapa-escuro pointer-events-none absolute right-0 top-0 h-full w-full border-0 md:w-[160%]"
          />
          {/* o mapa nasce do fundo da página */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-background to-transparent" />
          {/* escurece atrás do cartão (sem cobrir os créditos do Google, embaixo) */}
          <div className="absolute bottom-7 right-0 top-0 hidden w-3/5 bg-gradient-to-l from-background/80 via-background/40 to-transparent md:block" />
          {/* etiqueta ao lado do pino (o pino fica no centro do mapa) */}
          <span className="absolute left-1/2 top-[150px] ml-4 -translate-y-[30px] whitespace-nowrap rounded-full border border-white/10 bg-background/85 px-3 py-1.5 text-xs font-semibold text-foreground shadow-lg md:left-[20%] md:top-1/2">
            Codifica · Leblon
          </span>
        </div>

        <div className="container relative mx-auto max-w-6xl px-4 pb-24 pt-[316px] md:py-24">
          <div
            className={`rounded-3xl border border-white/10 bg-background/80 p-6 shadow-2xl backdrop-blur-xl md:ml-auto md:max-w-md md:p-8 ${aparece("delay-200")}`}
          >
            {/* Mensagem: escolhe o assunto, escreve se quiser e abre pronta no WhatsApp */}
            <form onSubmit={enviar}>
              <fieldset>
                <legend className="mb-3 text-sm font-medium text-foreground">Sobre o que você quer falar?</legend>
                <div className="flex flex-wrap gap-2">
                  {ASSUNTOS.map((a) => (
                    <label key={a.id} className="cursor-pointer">
                      <input
                        type="radio"
                        name="contato-assunto"
                        value={a.id}
                        checked={assunto === a.id}
                        onChange={() => setAssunto(a.id)}
                        className="peer sr-only"
                      />
                      <span className="inline-flex rounded-full border border-border px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground peer-checked:border-primary/60 peer-checked:bg-primary/15 peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-primary/60">
                        {a.rotulo}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label htmlFor="contato-descricao" className="sr-only">
                Sua mensagem (opcional)
              </label>
              <Textarea
                id="contato-descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder={
                  assunto === "sistema"
                    ? "O que o sistema precisa fazer? Ex.: agenda online, pagamentos, área do cliente (opcional)"
                    : "Escreva sua mensagem (opcional)"
                }
                rows={4}
                className="mt-5 resize-none rounded-xl border-border/60 bg-background/60 px-4 py-3"
              />

              {/* Mesmo botão com água do site, em verde: no hover a água sobe e o ícone balança (index.css, "nav-cta-whatsapp") */}
              <button type="submit" className="nav-cta nav-cta-largo nav-cta-whatsapp mt-5">
                <AguaBotao />
                <span className="nav-cta-rotulo inline-flex items-center gap-2">
                  <WhatsAppIcon className="nav-cta-icone h-5 w-5" />
                  Conversar no WhatsApp
                </span>
                <span className="nav-cta-seta" aria-hidden>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} />
                </span>
              </button>
              <p className="mt-2.5 text-center text-xs text-muted-foreground">A mensagem já abre pronta no WhatsApp.</p>
            </form>

            {/* Contatos: ícone, rótulo pequeno e o dado; endereço e WhatsApp são clicáveis na linha toda */}
            <ul className="-mx-2.5 mt-6 space-y-1 border-t border-border/60 pt-4">
              <li>
                <a
                  href={ENDERECO.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3.5 rounded-2xl px-2.5 py-2.5 transition-colors hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <IconeContato>
                    <MapPin className="h-[18px] w-[18px]" />
                  </IconeContato>
                  <span className="min-w-0 flex-1">
                    <Rotulo>Endereço</Rotulo>
                    <span className="mt-0.5 block text-sm font-medium text-foreground">{ENDERECO.linha1}</span>
                    <span className="block text-xs text-muted-foreground">{ENDERECO.linha2}</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                  />
                  <span className="sr-only">(abre no Google Maps)</span>
                </a>
              </li>
              <li>
                <a
                  href={linkWhatsapp("Olá! Gostaria de falar com a Codifica.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => registrar("clique_whatsapp", "contato_direto")}
                  className="group flex items-center gap-3.5 rounded-2xl px-2.5 py-2.5 transition-colors hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <IconeContato verde>
                    <WhatsAppIcon className="h-[18px] w-[18px]" />
                  </IconeContato>
                  <span className="min-w-0 flex-1">
                    <Rotulo>WhatsApp</Rotulo>
                    <span className="mt-0.5 block text-sm font-medium text-foreground">{WHATSAPP_TEXTO}</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                  />
                </a>
              </li>
              <li className="flex items-center gap-3.5 px-2.5 py-2.5">
                <IconeContato>
                  <Clock className="h-[18px] w-[18px]" />
                </IconeContato>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Rotulo>Horário</Rotulo>
                    {aberto ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-px text-[11px] font-medium text-emerald-300">
                        <span className="relative flex h-1.5 w-1.5" aria-hidden>
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        </span>
                        Atendendo agora
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-px text-[11px] font-medium text-muted-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60" aria-hidden />
                        Fora do horário
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-foreground">Segunda a sexta-feira</span>
                  <span className="block text-xs text-muted-foreground">{HORARIO_HORAS}</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;

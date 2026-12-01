import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Code, Github, Instagram, Mail, MapPin } from "lucide-react";
import { CONTRATADA, WHATSAPP_TEXTO, linkWhatsapp } from "@/config/oferta";

// WhatsApp SVG Icon Component
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.525 3.687" />
  </svg>
);

const subirAoTopo = () => window.scrollTo({ top: 0, behavior: "smooth" });
const subirDepois = () => setTimeout(subirAoTopo, 100);

type LinkRodape = { to: string; rotulo: string; onClick?: () => void; state?: Record<string, string> };

const NAVEGACAO: LinkRodape[] = [
  { to: "/", rotulo: "Início", onClick: subirAoTopo },
  { to: "/presenca-no-google", rotulo: "Site + Google" },
  { to: "/portfolio", rotulo: "Projetos", onClick: subirDepois },
  { to: "/sobre", rotulo: "Sobre", onClick: subirDepois },
];

const SERVICOS: LinkRodape[] = [
  { to: "/presenca-no-google", rotulo: "Site + Perfil do Google" },
  { to: "/como-funciona", rotulo: "Como funciona" },
  { to: "/contrato", rotulo: "Contrato" },
  { to: "/", rotulo: "Sistemas sob medida", state: { target: "contact" } }, // desce até o "Fale conosco"
];

const REDES = [
  { href: "https://github.com/ccodifica", rotulo: "GitHub", Icone: Github },
  { href: "https://www.instagram.com/ccodifica/", rotulo: "Instagram", Icone: Instagram },
];

const LINK = "text-muted-foreground transition-colors duration-300 hover:text-primary";

/** Coluna com título pequeno em maiúsculas (o h3 global do site é grande; aqui o tamanho vem da classe). */
const Coluna = ({ titulo, className = "", children }: { titulo: string; className?: string; children: ReactNode }) => (
  <div className={className}>
    <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/80">{titulo}</h3>
    <ul className="mt-3 space-y-1.5 text-[13px]">{children}</ul>
  </div>
);

const ListaDeLinks = ({ links }: { links: LinkRodape[] }) => (
  <>
    {links.map((l) => (
      <li key={l.rotulo}>
        <Link to={l.to} state={l.state} onClick={l.onClick} className={`${LINK} link-underline`}>
          {l.rotulo}
        </Link>
      </li>
    ))}
  </>
);

/**
 * Rodapé compacto: a marca à esquerda (logo e descrição curta), três colunas à direita
 * (Navegação, Serviços e Contato) e, embaixo de uma divisória fina, uma barra só com os direitos,
 * a identificação de quem emite a nota, Termos, Privacidade e as redes.
 */
const Footer = () => {
  const ano = new Date().getFullYear();

  return (
    <footer id="footer" className="bg-background">
      {/* divisória do topo: linha fina com um brilho roxo no meio */}
      <div aria-hidden className="h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="container mx-auto px-4 pb-6 pt-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Marca */}
          <div className="lg:col-span-5">
            <Link to="/" onClick={subirAoTopo} className="inline-flex items-center gap-2 text-lg font-bold">
              <Code className="h-5 w-5 text-primary" aria-hidden />
              <span className="hero-text">Codifica</span>
            </Link>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
              Sites e Perfil do Google para negócios locais, e sistemas sob medida para quem precisa de mais. Feito no Rio de
              Janeiro, direto com quem desenvolve.
            </p>
          </div>

          {/* Links e contato */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:col-span-7">
            <Coluna titulo="Navegação">
              <ListaDeLinks links={NAVEGACAO} />
            </Coluna>
            <Coluna titulo="Serviços">
              <ListaDeLinks links={SERVICOS} />
            </Coluna>
            <Coluna titulo="Contato" className="col-span-2 sm:col-span-1">
              <li>
                <a href="mailto:ccodifica@gmail.com" className={`inline-flex items-center gap-2 ${LINK}`}>
                  <Mail className="h-3.5 w-3.5 shrink-0 text-primary/80" aria-hidden />
                  ccodifica@gmail.com
                </a>
              </li>
              <li>
                <a
                  href={linkWhatsapp("Olá! Gostaria de saber mais sobre os serviços da Codifica.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 ${LINK}`}
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-primary/80" />
                  <span>
                    WhatsApp <span className="text-muted-foreground/70">{WHATSAPP_TEXTO}</span>
                  </span>
                </a>
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/80" aria-hidden />
                Rio de Janeiro, Brasil
              </li>
            </Coluna>
          </div>
        </div>

        {/* Barra de baixo: direitos e identificação à esquerda; documentos e redes à direita */}
        <div className="mt-8 flex flex-col gap-3 border-t border-border/50 pt-5 text-xs text-muted-foreground lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <p className="leading-relaxed">
            © {ano} Codifica. Todos os direitos reservados.
            {CONTRATADA.cnpj && (
              <span className="text-muted-foreground/70">
                {" · "}
                {CONTRATADA.razaoSocial ? `${CONTRATADA.razaoSocial} · ` : ""}
                <span className="whitespace-nowrap">CNPJ {CONTRATADA.cnpj}</span>
              </span>
            )}
          </p>
          <div className="flex shrink-0 items-center gap-4">
            <nav aria-label="Documentos" className="flex items-center gap-3">
              <Link to="/termos" className="transition-colors duration-300 hover:text-primary">
                Termos de Uso
              </Link>
              <span aria-hidden className="h-1 w-1 rounded-full bg-muted-foreground/40" />
              <Link to="/privacidade" className="transition-colors duration-300 hover:text-primary">
                Política de Privacidade
              </Link>
            </nav>
            <span aria-hidden className="h-4 w-px bg-border" />
            <div className="flex items-center gap-3">
              {REDES.map(({ href, rotulo, Icone }) => (
                <a
                  key={rotulo}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={rotulo}
                  className="transition-colors duration-300 hover:text-primary"
                >
                  <Icone className="h-4 w-4" aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

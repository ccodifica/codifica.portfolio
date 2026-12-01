import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// Superfície da água: o mesmo desenho das ondas dos pilares da página Sobre (dois períodos,
// para a onda andar em loop sem emenda).
const ONDA = "M0 10 C13.3 4 26.7 4 40 10 S66.7 16 80 10 S106.7 4 120 10 S146.7 16 160 10 V20 H0 Z";

/** A água por dentro do botão (nível, superfície com as duas ondas e corpo). Também usada no botão
 * de WhatsApp do "Fale conosco", com as cores da variante "nav-cta-whatsapp". */
export const AguaBotao = () => (
  <span className="nav-cta-agua" aria-hidden>
    <span className="nav-cta-nivel">
      <span className="nav-cta-superficie">
        <svg className="nav-cta-onda nav-cta-onda-tras" viewBox="0 0 160 20" preserveAspectRatio="none">
          <path d={ONDA} />
        </svg>
        <svg className="nav-cta-onda" viewBox="0 0 160 20" preserveAspectRatio="none">
          <path d={ONDA} />
        </svg>
      </span>
      <span className="nav-cta-corpo" />
    </span>
  </span>
);

const VARIANTES = {
  nav: "nav-cta", // topo do site no computador
  menu: "nav-cta nav-cta-largo", // menu do celular: largura toda
  plano: "nav-cta nav-cta-largo nav-cta-plano", // dentro do plano da seção "Quanto custa"
  destaque: "nav-cta nav-cta-destaque", // chamadas no meio da página: maior; no celular, largura toda
};

/**
 * Botão principal com água: pílula roxa que, no hover, enche de água roxa clara subindo de baixo
 * (com um leve balanço ao chegar e a superfície agitando e acalmando), como os pilares da página
 * Sobre; ao tirar o mouse, a água desce. A seta fica num círculo no fim.
 * Estilos em index.css ("nav-cta").
 */
const BotaoAgua = ({
  to,
  rotulo,
  onClick,
  variante = "nav",
}: {
  to: string;
  rotulo: string;
  onClick?: () => void;
  variante?: keyof typeof VARIANTES;
}) => (
  <Link to={to} onClick={onClick} className={VARIANTES[variante]}>
    <AguaBotao />
    <span className="nav-cta-rotulo">{rotulo}</span>
    <span className="nav-cta-seta" aria-hidden>
      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} />
    </span>
  </Link>
);

export default BotaoAgua;

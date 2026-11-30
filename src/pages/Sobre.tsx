import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TechCarousel from "@/components/TechCarousel";
import LinhaDoTempo from "@/components/sobre/LinhaDoTempo";
import Pilares from "@/components/sobre/Pilares";
import { Button } from "@/components/ui/button";
import { OFERTA } from "@/config/oferta";
import { ROTAS } from "@/config/rotas";
import { registrar } from "@/lib/metricas";

const GARANTIAS = [
  `Prévia grátis em até ${OFERTA.prazoPreviaHoras} horas úteis`,
  "Você só paga se aprovar",
  "Preço fechado",
];

const Sobre = () => {
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();

  const handleContactClick = () => {
    navigate('/', { state: { target: 'contact' } });
  };

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background overflow-x-clip">
      <Header />
      <main>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,_hsl(262_100%_58%_/_0.1),_transparent_50%)] animate-pulse" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,_hsl(195_100%_50%_/_0.1),_transparent_50%)] animate-pulse" />

        <div className="container mx-auto px-4 relative z-10">
          <div
            className={`text-center transition-all duration-1000 ${
              isVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-8"
            }`}
          >
            <h1 className="text-4xl md:text-6xl font-bold font-manrope mb-6 text-balance leading-tight">
              Sobre a<span className="text-primary"> Codifica</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto text-balance leading-relaxed">
              Sites e sistemas para negócios locais, feitos por quem você
              conhece e com quem fala direto.
            </p>
          </div>
        </div>
      </section>

      <LinhaDoTempo />

      {/* Mission Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-manrope mb-6">
              Nossa Missão
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
              Fazer o negócio local ser encontrado e escolhido na internet, sem
              complicação: preço fechado, prazo curto, conversa direta e um site
              que continua funcionando depois da entrega.
            </p>
          </div>
        </div>

        {/* Full-width Tech Carousel */}
        <TechCarousel />
      </section>

      <Pilares />

      {/* CTA Section */}
      <section className="py-20 md:py-24">
        <div className="container mx-auto px-4">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-b from-primary/10 via-card/60 to-card/30 px-6 py-14 text-center shadow-2xl md:px-16 md:py-16">
            <div aria-hidden className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
            <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 h-48 w-full max-w-xl -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />

            <h2 className="relative mx-auto max-w-2xl text-balance font-manrope text-3xl font-bold leading-tight md:text-5xl">
              Pronto para transformar <span className="text-primary">sua ideia</span> em realidade?
            </h2>
            <p className="relative mx-auto mt-5 max-w-xl text-balance text-base leading-relaxed text-muted-foreground md:text-lg">
              Peça a prévia grátis do seu site ou veja o que já fizemos para outros negócios. Quem responde é quem
              desenvolve.
            </p>

            <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="group h-12 rounded-xl px-8 text-base font-semibold shadow-lg shadow-primary/25">
                <Link to={ROTAS.produto} onClick={() => registrar("clique_comecar", "quero_meu_site_sobre")}>
                  Quero meu site
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-xl border-primary/50 bg-transparent px-8 text-base font-semibold text-foreground hover:border-primary/80 hover:bg-primary/10 hover:text-foreground"
              >
                <Link to="/portfolio">Quero ver projetos</Link>
              </Button>
            </div>

            <ul className="relative mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {GARANTIAS.map((garantia) => (
                <li key={garantia} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-primary" aria-hidden />
                  {garantia}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      </main>
      <Footer />
    </div>
  );
};

export default Sobre;

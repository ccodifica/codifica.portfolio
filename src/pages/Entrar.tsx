import { FormEvent, useContext, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { OTPInput, OTPInputContext, REGEXP_ONLY_DIGITS } from "input-otp";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { ROTAS } from "@/config/rotas";
import { linkWhatsapp } from "@/config/oferta";
import { registrar } from "@/lib/metricas";

/**
 * Login sem senha: e-mail → código de 6 dígitos → dentro.
 *
 * Tela enxuta, sem o menu do site: "Voltar ao site" e o logo animado no topo, o
 * formulário numa coluna só e os links de apoio no rodapé. O e-mail é enviado pela
 * seta dentro do campo; o código confere sozinho ao digitar o 6º dígito. Quem já
 * entrou é redirecionado; quem é da equipe escolhe entre o painel e a visão de
 * cliente. Estilos em index.css ("entrar-").
 */

const EMAIL_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MSG_AJUDA = "Oi! Estou com problema para entrar na área do cliente da Codifica.";

// Atalho para abrir a caixa de entrada dos provedores mais comuns
const CAIXAS: { re: RegExp; nome: string; url: string }[] = [
  { re: /^(gmail|googlemail)\.com$/, nome: "Gmail", url: "https://mail.google.com/mail/u/0/#inbox" },
  { re: /^(outlook|hotmail|live|msn)\.com(\.br)?$/, nome: "Outlook", url: "https://outlook.live.com/mail/0/" },
  { re: /^(yahoo|ymail)\.com(\.br)?$/, nome: "Yahoo Mail", url: "https://mail.yahoo.com/" },
  { re: /^(icloud|me|mac)\.com$/, nome: "iCloud Mail", url: "https://www.icloud.com/mail/" },
];

const relogio = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const linkDiscreto =
  "rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60";

/** Logo da Codifica com animação contínua: os sinais < > se abrem e um brilho passa pelo nome. */
const LogoAnimado = () => (
  <span className="flex items-center space-x-2 text-2xl">
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="entrar-logo-icone h-8 w-8 overflow-visible text-primary"
    >
      <polyline className="entrar-logo-esq" points="8 6 2 12 8 18" />
      <polyline className="entrar-logo-dir" points="16 18 22 12 16 6" />
    </svg>
    <span className="entrar-logo-texto">Codifica</span>
  </span>
);

/** Uma casa do código (lê o estado do campo invisível do input-otp). */
const Casa = ({ indice }: { indice: number }) => {
  const { char, hasFakeCaret, isActive } = useContext(OTPInputContext).slots[indice];
  return (
    <div
      data-ativa={isActive ? "true" : "false"}
      data-cheia={char ? "true" : "false"}
      className="entrar-casa relative grid h-12 place-items-center rounded-lg border font-manrope text-xl font-semibold tabular-nums text-foreground"
    >
      {char}
      {hasFakeCaret && <span aria-hidden className="entrar-cursor absolute h-5 w-px bg-foreground" />}
    </div>
  );
};

const Titulo = ({ texto, children }: { texto: string; children?: ReactNode }) => (
  <div className="text-center">
    <h1 className="font-manrope text-3xl font-bold leading-tight tracking-tight text-foreground">{texto}</h1>
    {children && <p className="mt-2.5 text-balance text-[15px] leading-relaxed text-muted-foreground">{children}</p>}
  </div>
);

const Entrar = () => {
  const { user, isLoading, enviarCodigo, entrarComCodigo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = (location.state as { from?: string } | null)?.from;

  const [etapa, setEtapa] = useState<"email" | "codigo">("email");
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [tremor, setTremor] = useState(0); // a cada código errado, as casas balançam
  const [reenviarEm, setReenviarEm] = useState(0);

  // Já logado: cliente vai direto; admin escolhe se entra no painel ou como cliente (para testar)
  useEffect(() => {
    if (isLoading || !user) return;
    if (destino) navigate(destino, { replace: true });
    else if (user.role !== "admin") navigate(ROTAS.minhaArea, { replace: true });
  }, [user, isLoading, navigate, destino]);

  useEffect(() => {
    if (reenviarEm <= 0) return;
    const t = setTimeout(() => setReenviarEm((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [reenviarEm]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const emailLimpo = email.trim().toLowerCase();
  const emailValido = EMAIL_VALIDO.test(email.trim());
  const caixa = CAIXAS.find((c) => c.re.test(emailLimpo.split("@")[1] ?? ""));

  const pedirCodigo = async (e?: FormEvent) => {
    e?.preventDefault();
    setErro("");
    if (!emailValido) {
      setErro("Confira o e-mail.");
      return;
    }
    setEnviando(true);
    try {
      await enviarCodigo(email);
      if (etapa === "codigo") setAviso("Enviamos um novo código.");
      setEtapa("codigo");
      setCodigo("");
      setReenviarEm(60);
    } catch (err) {
      setErro((err as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  const conferir = async (valor = codigo) => {
    if (valor.length !== 6) return;
    setErro("");
    setAviso("");
    setEnviando(true);
    try {
      const u = await entrarComCodigo(email, valor);
      if (destino) navigate(destino, { replace: true });
      else if (u.role !== "admin") navigate(ROTAS.minhaArea, { replace: true });
      // admin: o useEffect não redireciona e a tela mostra a escolha
    } catch (err) {
      setErro((err as Error).message);
      setCodigo("");
      setTremor((t) => t + 1);
    } finally {
      setEnviando(false);
    }
  };

  const trocarEmail = () => {
    setEtapa("email");
    setErro("");
    setAviso("");
  };

  // O que a tela mostra agora
  const vaiRedirecionar = !!user && (!!destino || user.role !== "admin");
  const modo = isLoading || vaiRedirecionar ? "verificando" : user?.role === "admin" ? "equipe" : etapa;

  return (
    <div className="entrar-fundo flex min-h-screen flex-col">
      {/* No celular o logo fica numa linha própria, abaixo do "Voltar ao site" */}
      <header className="flex flex-col items-center gap-5 px-4 pt-4 sm:relative sm:block sm:px-6 sm:pt-6">
        <Link
          to="/"
          className="group inline-flex h-10 items-center gap-2 self-start rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:absolute sm:left-6 sm:top-6"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" aria-hidden />
          Voltar ao site
        </Link>
        <Link
          to="/"
          className="mx-auto flex h-10 w-fit items-center rounded-md font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <LogoAnimado />
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-[22rem]">
          <div key={modo} className="entrar-passo">
            {modo === "verificando" && (
              <div className="flex min-h-[12rem] flex-col items-center justify-center gap-3" role="status">
                <LoaderCircle className="h-6 w-6 animate-spin text-primary" aria-hidden />
                <p className="text-sm text-muted-foreground">{user ? "Abrindo sua área…" : "Verificando seu acesso…"}</p>
              </div>
            )}

            {modo === "email" && (
              <>
                <Titulo texto="Entrar">Informe seu e-mail de cliente</Titulo>
                <form onSubmit={pedirCodigo} noValidate className="mt-8">
                  <label htmlFor="entrar-email" className="sr-only">
                    E-mail do seu pedido
                  </label>
                  <div className="relative">
                    <input
                      id="entrar-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoFocus
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (erro) setErro("");
                      }}
                      aria-invalid={erro ? true : undefined}
                      aria-describedby={erro ? "entrar-erro" : undefined}
                      className="entrar-campo h-[3.25rem] w-full rounded-xl bg-transparent pl-4 pr-14 text-base font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground/70"
                    />
                    <button
                      type="submit"
                      disabled={enviando}
                      data-pronto={emailValido ? "true" : "false"}
                      aria-label="Receber código"
                      title="Receber código"
                      className="entrar-enviar absolute inset-y-0 right-2 my-auto grid h-9 w-9 place-items-center rounded-full disabled:cursor-default"
                    >
                      {enviando ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
                      ) : (
                        <ArrowRight className="h-4 w-4" strokeWidth={2.25} aria-hidden />
                      )}
                    </button>
                  </div>
                  {erro && (
                    <p id="entrar-erro" role="alert" className="mt-2 text-sm text-red-400">
                      {erro}
                    </p>
                  )}
                </form>
                <p className="mt-8 text-center text-sm text-muted-foreground">
                  Ainda não é cliente?{" "}
                  <Link
                    to="/comecar"
                    className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    Peça sua prévia grátis
                  </Link>
                </p>
              </>
            )}

            {modo === "codigo" && (
              <>
                <Titulo texto="Digite o código">
                  Enviamos 6 dígitos para <span className="text-foreground">{emailLimpo}</span>.{" "}
                  <button
                    type="button"
                    onClick={trocarEmail}
                    className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    Trocar
                  </button>
                </Titulo>

                <div
                  className="entrar-codigo mt-8"
                  data-erro={erro ? "true" : "false"}
                  data-tremor={tremor === 0 ? "0" : tremor % 2 ? "a" : "b"}
                >
                  <OTPInput
                    maxLength={6}
                    value={codigo}
                    autoFocus
                    inputMode="numeric"
                    pattern={REGEXP_ONLY_DIGITS}
                    pasteTransformer={(texto) => texto.replace(/\D/g, "")}
                    onChange={(v) => {
                      const so = v.replace(/\D/g, "");
                      setCodigo(so);
                      if (erro) setErro("");
                      if (so.length === 6) conferir(so);
                    }}
                    aria-label="Código de 6 dígitos"
                    containerClassName="grid grid-cols-6 gap-2"
                  >
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <Casa key={i} indice={i} />
                    ))}
                  </OTPInput>
                </div>

                {/* Sem botão: o código confere sozinho no 6º dígito */}
                {enviando ? (
                  <p role="status" className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <LoaderCircle className="h-4 w-4 animate-spin text-primary" aria-hidden />
                    Conferindo…
                  </p>
                ) : erro ? (
                  <p role="alert" className="mt-4 text-center text-sm text-red-400">
                    {erro}
                  </p>
                ) : (
                  <p role="status" className={aviso ? "mt-4 text-center text-sm text-emerald-400" : "sr-only"}>
                    {aviso}
                  </p>
                )}

                <p className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                  {caixa && (
                    <a href={caixa.url} target="_blank" rel="noopener noreferrer" className={linkDiscreto}>
                      Abrir o {caixa.nome}
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={reenviarEm > 0 || enviando}
                    onClick={() => pedirCodigo()}
                    className={`${linkDiscreto} disabled:cursor-default disabled:text-muted-foreground/60`}
                  >
                    {reenviarEm > 0 ? (
                      <>
                        Reenviar em <span className="tabular-nums">{relogio(reenviarEm)}</span>
                      </>
                    ) : (
                      "Reenviar código"
                    )}
                  </button>
                </p>
              </>
            )}

            {modo === "equipe" && user && (
              <>
                <Titulo texto="Como você quer entrar?">
                  <span className="text-foreground">{user.email}</span> é da equipe Codifica.
                </Titulo>
                <div className="mt-8 space-y-3">
                  <Button asChild className="h-12 w-full rounded-lg text-[15px] font-semibold">
                    <Link to={ROTAS.admin} replace>
                      Painel da Codifica
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 w-full rounded-lg border-border bg-transparent text-[15px] font-semibold text-foreground hover:bg-muted/40 hover:text-foreground"
                  >
                    <Link to={ROTAS.minhaArea} replace>
                      Ver como cliente
                    </Link>
                  </Button>
                </div>
                <p className="mt-6 text-center text-xs text-muted-foreground">Dá para trocar depois pelo menu da sua conta.</p>
              </>
            )}
          </div>
        </div>
      </main>

      <footer className="px-5 pb-8">
        <nav
          aria-label="Links de apoio"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground"
        >
          <a
            href={linkWhatsapp(MSG_AJUDA)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => registrar("clique_whatsapp")}
            className={linkDiscreto}
          >
            Ajuda no WhatsApp
          </a>
          <Link to="/termos" className={linkDiscreto}>
            Termos
          </Link>
          <Link to="/privacidade" className={linkDiscreto}>
            Privacidade
          </Link>
        </nav>
      </footer>
    </div>
  );
};

export default Entrar;

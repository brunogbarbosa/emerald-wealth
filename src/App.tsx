import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Compass,
  Menu,
  Laptop,
  Layers3,
  MapPin,
  MessageCircle,
  Plus,
  ShieldCheck,
  Target,
  X,
} from "lucide-react";
import { benefits, questions, steps, testimonials } from "./content";
import { contactLabel, LeadForm, WhatsAppLink } from "./LeadForm";
import { PrivacyControls } from "./PrivacyControls";
import { track } from "./tracking";

const icons = { compass: Compass, layers: Layers3, target: Target };

function usePageReveals() {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in-view");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -22px", threshold: 0.12 },
    );

    document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

function Wordmark() {
  return (
    <div className="wordmark">
      <span className="wordmark-mark" aria-hidden="true">
        L·C
      </span>
      <div className="wordmark-copy">
        <span>Letícia Cristina</span>
        <strong>
          XP Investimentos <span>· InvestSmart</span>
        </strong>
      </div>
    </div>
  );
}

const navigation = [
  ["#top", "Início"],
  ["#servicos", "Assessoria"],
  ["#sobre", "Sobre"],
  ["#perguntas", "Dúvidas"],
] as const;

function ContactLink({
  className = "button button--primary",
  position,
  children = contactLabel,
}: {
  className?: string;
  position: "header" | "mobile_bar" | "process" | "closing";
  children?: string;
}) {
  return (
    <a className={className} href="#contato" onClick={() => track("cta_click", position)}>
      {children} <ArrowUpRight aria-hidden="true" size={16} />
    </a>
  );
}

function Header() {
  const mobileMenu = useRef<HTMLDialogElement>(null);
  const links = navigation.map(([href, label]) => (
    <a key={href} href={href} onClick={() => mobileMenu.current?.close()}>
      {label}
    </a>
  ));

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Wordmark />
        <nav className="header-nav" aria-label="Navegação principal">
          {links}
        </nav>
        <ContactLink className="button button--outline header-action" position="header">
          Quero conversar
        </ContactLink>
        <button
          className="menu-button"
          type="button"
          aria-label="Abrir menu"
          onClick={() => mobileMenu.current?.showModal()}
        >
          <Menu size={22} aria-hidden="true" />
        </button>
      </div>
      <dialog className="mobile-menu" ref={mobileMenu} aria-labelledby="menu-title">
        <div className="message-dialog-header">
          <h2 id="menu-title">Navegação</h2>
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => mobileMenu.current?.close()}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Navegação mobile">
          {links}
          <a
            href="#contato"
            onClick={() => {
              mobileMenu.current?.close();
              track("cta_click", "header");
            }}
          >
            Quero conversar
          </a>
        </nav>
      </dialog>
    </header>
  );
}

function MobileContact() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const contact = document.getElementById("contato");
    const closing = document.getElementById("fechamento");
    const footer = document.querySelector(".site-footer");
    if (!contact || !closing || !footer) return;

    const observer = new IntersectionObserver(() => {
      const top = contact.getBoundingClientRect().bottom;
      const viewport = window.innerHeight;
      const closingVisible = closing.getBoundingClientRect().top < viewport;
      const footerVisible = footer.getBoundingClientRect().top < viewport;
      setVisible(top < 0 && !closingVisible && !footerVisible);
    });
    for (const element of [contact, closing, footer]) observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return visible ? (
    <aside className="mobile-contact" aria-label="Solicitar uma conversa">
      <ContactLink position="mobile_bar">Quero conversar</ContactLink>
    </aside>
  ) : null;
}

function ClientStories() {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const message = useRef<HTMLDialogElement>(null);
  const { quote, image, width, height, alt } = testimonials[active];
  const source = import.meta.env.DEV
    ? "/src/assets/" + image + ".png"
    : "/media/" + image + ".webp";
  const thumbnail = import.meta.env.DEV ? source : "/media/" + image + "-preview.webp";

  return (
    <div className="testimonials" data-reveal>
      <div className="testimonial-copy">
        <h2 id="depoimentos">Confiança construída no acompanhamento</h2>
        <blockquote aria-live="polite" aria-atomic="true">
          “{quote}”
        </blockquote>
        <div className="story-controls" aria-label="Escolher depoimento">
          <button
            type="button"
            aria-label="Depoimento anterior"
            onClick={() => setActive((active + testimonials.length - 1) % testimonials.length)}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <span aria-label={`Depoimento ${active + 1} de ${testimonials.length}`}>
            {active + 1} / {testimonials.length}
          </span>
          <button
            type="button"
            aria-label="Próximo depoimento"
            onClick={() => setActive((active + 1) % testimonials.length)}
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <figure className="message-preview">
        <button
          className="message-open"
          type="button"
          aria-label="Ampliar mensagem original"
          onClick={() => {
            message.current?.showModal();
            setExpanded(true);
            track("testimonial_open", "testimonials");
          }}
        >
          <img
            key={image}
            src={thumbnail}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
          />
        </button>
        <figcaption>Mensagem original · Ampliar</figcaption>
      </figure>
      <dialog
        className="message-dialog"
        ref={message}
        aria-labelledby="message-title"
        onClose={() => setExpanded(false)}
      >
        <div className="message-dialog-header">
          <h2 id="message-title">Mensagem original</h2>
          <button
            type="button"
            aria-label="Fechar mensagem"
            onClick={() => message.current?.close()}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        {expanded && <img src={source} alt={alt} width={width} height={height} decoding="async" />}
      </dialog>
    </div>
  );
}

export default function App() {
  const [selectedGoal, setSelectedGoal] = useState("");
  usePageReveals();

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <Header />

      <main id="conteudo" tabIndex={-1}>
        <section id="top" className="hero" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Assessoria personalizada de investimentos</p>
              <h1 id="hero-title">
                Invista com mais clareza, <em>estratégia e direção.</em>
              </h1>
              <p className="hero-intro">
                Com Letícia Cristina, assessora da InvestSmart, vinculada à XP Investimentos, você
                entende quais alternativas combinam com seu perfil e seus objetivos.
              </p>

              <div id="contato" className="hero-form" tabIndex={-1}>
                <LeadForm selectedGoal={selectedGoal} onGoalChange={setSelectedGoal} />
              </div>
            </div>

            <figure className="hero-portrait">
              <picture>
                {!import.meta.env.DEV && (
                  <>
                    <source
                      type="image/avif"
                      srcSet="/media/leticia-retrato-480.avif 480w, /media/leticia-retrato-760.avif 760w, /media/leticia-retrato-1024.avif 1024w"
                      sizes="(min-width: 1200px) 480px, (min-width: 900px) 43vw, (min-width: 500px) 347px, 81vw"
                    />
                    <source
                      type="image/webp"
                      srcSet="/media/leticia-retrato-480.webp 480w, /media/leticia-retrato-760.webp 760w, /media/leticia-retrato-1024.webp 1024w"
                      sizes="(min-width: 1200px) 480px, (min-width: 900px) 43vw, (min-width: 500px) 347px, 81vw"
                    />
                  </>
                )}
                <img
                  src={
                    import.meta.env.DEV
                      ? "/src/assets/leticia-hero-original.png"
                      : "/media/leticia-retrato-760.webp"
                  }
                  alt="Letícia Cristina, assessora de investimentos"
                  width="1024"
                  height="1536"
                  fetchPriority="high"
                />
              </picture>
            </figure>
          </div>

          <div className="hero-credentials">
            <ul className="container">
              <li>
                <BadgeCheck aria-hidden="true" />
                <span>
                  <span className="credential-detail">Certificação </span>ANCORD
                </span>
              </li>
              <li>
                <ShieldCheck aria-hidden="true" />
                <span>
                  <span className="credential-detail">Registro na </span>CVM
                </span>
              </li>
              <li>
                <Laptop aria-hidden="true" /> Atendimento online
              </li>
            </ul>
          </div>
        </section>

        <section id="servicos" className="section section--base" aria-labelledby="solucao">
          <div className="container">
            <div className="service-heading" data-reveal>
              <h2 id="solucao">Em que momento você está?</h2>
              <p>Escolha um objetivo para iniciar a conversa.</p>
            </div>
            <ul className="benefits" data-reveal>
              {benefits.map(({ key, goal, title, text, action }) => {
                const Icon = icons[key];
                return (
                  <li key={key}>
                    <a
                      className="goal-card"
                      href="#contato"
                      onClick={() => {
                        setSelectedGoal(goal);
                        track("objective_selected", "goal_card");
                        document.getElementById("contato")?.focus({ preventScroll: true });
                      }}
                    >
                      <Icon className="goal-icon" size={23} aria-hidden="true" />
                      <div>
                        <h3>{title}</h3>
                        <p>{text}</p>
                        <span className="goal-action">{action}</span>
                      </div>
                      <ArrowUpRight className="goal-arrow" size={18} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="section guidance" aria-labelledby="beneficios">
          <div className="container guidance-grid">
            <div data-reveal>
              <p className="eyebrow">Uma estratégia para o seu momento</p>
              <h2 id="beneficios">Mais clareza para decidir onde investir.</h2>
              <p>Veja como a assessoria conecta seu perfil às alternativas da XP Investimentos.</p>
            </div>
            <ul data-reveal>
              <li>
                <strong>Entenda suas escolhas.</strong> Compare alternativas e seus riscos.
              </li>
              <li>
                <strong>Organize seus investimentos.</strong> Tenha seus objetivos e prazos como
                referência.
              </li>
              <li>
                <strong>Planeje a diversificação.</strong> Conheça possibilidades compatíveis com
                seu perfil.
              </li>
            </ul>
          </div>
          <div className="container process" data-reveal>
            <h2>Como funciona a assessoria</h2>
            <ol className="steps">
              {steps.map(({ title, description }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
            <ContactLink className="button button--outline" position="process">
              Quero entender minhas possibilidades
            </ContactLink>
          </div>
        </section>

        <section id="sobre" className="section section--surface" aria-labelledby="assessora">
          <div className="container about-grid">
            <figure className="about-portrait" data-reveal>
              <img
                src={import.meta.env.DEV ? "/leticia-2.png" : "/media/leticia-perfil-800.webp"}
                srcSet={
                  import.meta.env.DEV
                    ? undefined
                    : "/media/leticia-perfil-480.webp 480w, /media/leticia-perfil-800.webp 800w"
                }
                sizes="(min-width: 768px) 370px, calc(100vw - 40px)"
                alt="Letícia Cristina em retrato de camisa branca"
                width="800"
                height="1201"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="about-copy" data-reveal>
              <p className="eyebrow">Quem vai acompanhar você</p>
              <h2 id="assessora">Prazer, sou Letícia Cristina.</h2>
              <p>Sou assessora de investimentos pela InvestSmart, vinculada à XP Investimentos.</p>
              <p>
                Ajudo você a entender as alternativas de investimento e avaliar o que faz sentido
                para o seu perfil, de acordo com os seus planos.
              </p>
              <p className="about-location">
                <MapPin size={17} aria-hidden="true" /> Volta Redonda (RJ) · Online em todo o Brasil
              </p>
            </div>
          </div>
        </section>

        <section className="section social-proof" aria-labelledby="depoimentos">
          <div className="container">
            <ClientStories />
          </div>
        </section>

        <section className="section next-step" aria-labelledby="fechamento">
          <div className="container decision-grid">
            <div className="conversation-panel closing-contact" data-reveal>
              <p className="eyebrow">Conversa inicial sem compromisso</p>
              <h2 id="fechamento">Seu próximo passo começa com uma conversa.</h2>
              <p>
                Conte o que você quer alcançar e conheça as possibilidades para os seus
                investimentos.
              </p>
              <div className="contact-actions">
                <ContactLink position="closing" />
                <WhatsAppLink className="text-link">
                  <MessageCircle size={16} aria-hidden="true" /> Chamar no WhatsApp
                </WhatsAppLink>
              </div>
            </div>
            <div className="faq-block" data-reveal>
              <h2 id="perguntas">Dúvidas rápidas</h2>
              <div className="faq">
                {questions.map(({ title, text }) => (
                  <details
                    key={title}
                    name="faq"
                    onToggle={(event) => {
                      if (event.currentTarget.open) track("faq_open", "faq");
                    }}
                  >
                    <summary>
                      {title}
                      <Plus size={18} aria-hidden="true" />
                    </summary>
                    <p>{text}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <Wordmark />
          <p>
            Assessoria prestada pela InvestSmart, escritório contratado pela XP Investimentos CCTVM
            S.A. Investimentos envolvem riscos. Rentabilidade passada não garante rentabilidade
            futura.
            <br />
            Ouvidoria XP Investimentos <a href="tel:08007223730">0800 722 3730</a>
          </p>
          <PrivacyControls />
        </div>
      </footer>
      <MobileContact />
    </>
  );
}

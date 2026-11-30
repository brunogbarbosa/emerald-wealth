import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Compass,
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
import { LeadForm, WhatsAppLink } from "./LeadForm";
import { PrivacyControls } from "./PrivacyControls";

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
        <strong>InvestSmart · XP Investimentos</strong>
      </div>
    </div>
  );
}

function ContactLink({ className = "button button--primary" }: { className?: string }) {
  return (
    <a className={className} href="#contato">
      Agendar conversa <ArrowUpRight aria-hidden="true" size={16} />
    </a>
  );
}

function MobileContact() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    let afterHero = false;
    let nearContact = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target.id === "top") {
            afterHero = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
          } else {
            nearContact = entry.isIntersecting;
          }
        }
        setVisible(afterHero && !nearContact);
      },
      { rootMargin: "0px 0px 60px" },
    );
    for (const id of ["top", "contato"]) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return visible ? (
    <aside className="mobile-contact" aria-label="Solicitar uma conversa">
      <ContactLink />
    </aside>
  ) : null;
}

function ClientStories() {
  const [active, setActive] = useState(0);
  const message = useRef<HTMLDialogElement>(null);
  const { quote, image, width, height, alt } = testimonials[active];
  const source = import.meta.env.DEV
    ? "/src/assets/" + image + ".png"
    : "/media/" + image + ".webp";

  return (
    <div className="testimonials" data-reveal>
      <div className="testimonial-copy">
        <h2 id="depoimentos">O que os clientes dizem</h2>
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
          onClick={() => message.current?.showModal()}
        >
          <img
            key={image}
            src={source}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
          />
        </button>
        <figcaption>Mensagem original · Toque para ampliar</figcaption>
      </figure>
      <dialog className="message-dialog" ref={message} aria-labelledby="message-title">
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
        <img
          src={source}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
        />
      </dialog>
    </div>
  );
}

const stepIcons = [Target, MessageCircle, Compass];

export default function App() {
  const [selectedGoal, setSelectedGoal] = useState("");
  usePageReveals();

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Wordmark />
          <nav className="header-nav" aria-label="Navegação principal">
            <a href="#top">Início</a>
            <a href="#sobre">Sobre</a>
            <a href="#servicos">Assessoria</a>
            <a href="#perguntas">Dúvidas</a>
          </nav>
          <ContactLink className="button button--outline header-action" />
        </div>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <section id="top" className="hero" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Assessoria de investimentos</p>
              <h1 id="hero-title">
                Seus investimentos,
                <br />
                <em>com um plano.</em>
              </h1>
              <p className="hero-intro">
                Orientação para começar a investir ou revisar sua carteira com Letícia Cristina,
                assessora da InvestSmart · XP.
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
              <h2 id="solucao">Qual é o seu próximo objetivo?</h2>
              <p>Escolha por onde quer começar.</p>
            </div>
            <ul className="benefits" data-reveal>
              {benefits.map(({ key, goal, title, text }) => {
                const Icon = icons[key];
                return (
                  <li key={key}>
                    <a className="goal-card" href="#contato" onClick={() => setSelectedGoal(goal)}>
                      <Icon className="goal-icon" size={23} aria-hidden="true" />
                      <div>
                        <h3>{title}</h3>
                        <p>{text}</p>
                      </div>
                      <ArrowUpRight className="goal-arrow" size={18} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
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
              <p className="eyebrow">Quem atende você</p>
              <h2 id="assessora">Letícia Cristina</h2>
              <p>Assessora de investimentos pela InvestSmart, vinculada à XP Investimentos.</p>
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
            <div className="conversation-panel closing-contact process" data-reveal>
              <p className="eyebrow">Conversa inicial sem compromisso</p>
              <h2 id="fechamento">
                Seu próximo passo
                <br />
                começa aqui.
              </h2>
              <ol className="steps" aria-label="Como é a primeira conversa">
                {steps.map(({ title }, index) => {
                  const Icon = stepIcons[index];
                  return (
                    <li key={title}>
                      <span className="step-icon">
                        <Icon size={22} aria-hidden="true" />
                      </span>
                      <h3>{title}</h3>
                    </li>
                  );
                })}
              </ol>
              <div className="contact-actions">
                <ContactLink />
                <WhatsAppLink position="contact_direct" className="text-link">
                  <MessageCircle size={16} aria-hidden="true" /> Chamar no WhatsApp
                </WhatsAppLink>
              </div>
            </div>
            <div className="faq-block" data-reveal>
              <h2 id="perguntas">Dúvidas rápidas</h2>
              <div className="faq">
                {questions.map(({ title, text }) => (
                  <details key={title} name="faq">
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

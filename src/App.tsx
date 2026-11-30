import { useEffect, useState } from "react";
import {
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

export default function App() {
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
              <p className="eyebrow">Conversa inicial sem compromisso</p>
              <h1 id="hero-title">
                Converse sobre seus <em>investimentos.</em>
              </h1>
              <p className="hero-intro">Para começar a investir ou rever sua carteira.</p>

              <div id="contato" className="hero-form" tabIndex={-1}>
                <LeadForm />
              </div>
            </div>

            <figure className="hero-portrait">
              <picture>
                {!import.meta.env.DEV && (
                  <>
                    <source
                      type="image/avif"
                      media="(max-width: 899px)"
                      srcSet="/media/leticia-hero-mobile-480.avif 480w, /media/leticia-hero-mobile-760.avif 760w"
                      sizes="100vw"
                    />
                    <source
                      type="image/webp"
                      media="(max-width: 899px)"
                      srcSet="/media/leticia-hero-mobile-480.webp 480w, /media/leticia-hero-mobile-760.webp 760w"
                      sizes="100vw"
                    />
                    <source
                      type="image/avif"
                      srcSet="/media/leticia-hero-480.avif 480w, /media/leticia-hero-760.avif 760w, /media/leticia-hero-1024.avif 1024w"
                      sizes="(min-width: 1200px) 566px, (min-width: 900px) 48vw, 100vw"
                    />
                    <source
                      type="image/webp"
                      srcSet="/media/leticia-hero-480.webp 480w, /media/leticia-hero-760.webp 760w, /media/leticia-hero-1024.webp 1024w"
                      sizes="(min-width: 1200px) 566px, (min-width: 900px) 48vw, 100vw"
                    />
                  </>
                )}
                <img
                  src={
                    import.meta.env.DEV
                      ? "/src/assets/leticia-hero-original.png"
                      : "/media/leticia-hero-760.webp"
                  }
                  alt="Letícia Cristina, assessora de investimentos"
                  width="1024"
                  height="1096"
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
          <div className="container service-grid">
            <div data-reveal>
              <p className="eyebrow">Assessoria de investimentos</p>
              <h2 id="solucao">Por onde começar?</h2>
            </div>
            <ul className="benefits" data-reveal>
              {benefits.map(({ key, title, text }) => {
                const Icon = icons[key];
                return (
                  <li key={key}>
                    <Icon size={20} aria-hidden="true" />
                    <div>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </div>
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

        <section className="section section--base" aria-labelledby="depoimentos">
          <div className="container">
            <div className="section-intro" data-reveal>
              <h2 id="depoimentos">O que os clientes dizem</h2>
            </div>
            <div className="testimonials" data-reveal>
              {testimonials.map(({ quote, image, width, height, alt }) => (
                <article className="testimonial" key={image}>
                  <blockquote>“{quote}”</blockquote>
                  <details className="original-message">
                    <summary>
                      Ver mensagem original <Plus size={16} aria-hidden="true" />
                    </summary>
                    <img
                      src={
                        import.meta.env.DEV
                          ? "/src/assets/" + image + ".png"
                          : "/media/" + image + ".webp"
                      }
                      alt={alt}
                      width={width}
                      height={height}
                      loading="lazy"
                      decoding="async"
                    />
                  </details>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--surface" aria-labelledby="passos">
          <div className="container process" data-reveal>
            <h2 id="passos">Como é a primeira conversa</h2>
            <ol className="steps">
              {steps.map(({ title, text }, index) => (
                <li key={title}>
                  <span aria-hidden="true">0{index + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section section--base" aria-labelledby="perguntas">
          <div className="container faq-grid">
            <h2 id="perguntas" data-reveal>
              Perguntas frequentes
            </h2>
            <div className="faq" data-reveal>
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
        </section>

        <section className="section section--deep contact" aria-labelledby="fechamento">
          <div className="container contact-grid closing-contact" data-reveal>
            <div>
              <h2 id="fechamento">Vamos conversar?</h2>
              <p>Conversa inicial sem compromisso.</p>
            </div>
            <div className="contact-actions">
              <ContactLink />
              <WhatsAppLink position="contact_direct" className="text-link">
                <MessageCircle size={16} aria-hidden="true" /> Chamar no WhatsApp
              </WhatsAppLink>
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

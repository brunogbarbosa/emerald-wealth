import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Compass,
  Layers3,
  MapPin,
  MessageCircle,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { benefits, concerns, questions, steps, testimonials } from "./content";
import { LeadForm, WhatsAppLink } from "./LeadForm";
import { PrivacyControls } from "./PrivacyControls";

const icons = { compass: Compass, layers: Layers3, conversation: MessageCircle };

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
      Conversar com a Letícia <ArrowUpRight aria-hidden="true" size={18} />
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
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Wordmark />
          <ContactLink className="button button--outline header-action" />
        </div>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <section id="top" className="hero" aria-labelledby="hero-title">
          <div className="hero-stage">
            <div className="container hero-grid">
              <div className="hero-copy">
                <p className="eyebrow">Assessoria de investimentos</p>
                <h1 id="hero-title">
                  <span className="hero-title-main">
                    <span>Seu</span>
                    <span>patrimônio,</span>
                  </span>
                  <em>nossa prioridade.</em>
                </h1>
                <p className="hero-intro">
                  Assessoria personalizada para alinhar seus investimentos aos seus objetivos, com
                  Letícia Cristina e a estrutura da InvestSmart, vinculada à XP.
                </p>
                <div className="hero-action">
                  <ContactLink />
                  <p>Conversa inicial sem compromisso</p>
                </div>
              </div>
            </div>

            <figure className="hero-portrait">
              <picture>
                {!import.meta.env.DEV && (
                  <>
                    <source
                      type="image/avif"
                      srcSet="/media/leticia-hero-480.avif 480w, /media/leticia-hero-760.avif 760w, /media/leticia-hero-853.avif 853w"
                      sizes="(min-width: 900px) 44vw, 100vw"
                    />
                    <source
                      type="image/webp"
                      srcSet="/media/leticia-hero-480.webp 480w, /media/leticia-hero-760.webp 760w, /media/leticia-hero-853.webp 853w"
                      sizes="(min-width: 900px) 44vw, 100vw"
                    />
                  </>
                )}
                <img
                  src="/leticia-1.png"
                  alt="Letícia Cristina, assessora de investimentos, em seu retrato profissional"
                  width="853"
                  height="1280"
                  fetchPriority="high"
                />
              </picture>
              <figcaption>Volta Redonda / RJ · Atendimento online</figcaption>
            </figure>
          </div>
          <div className="hero-credentials">
            <ul className="container">
              <li>
                <BadgeCheck size={19} aria-hidden="true" /> Certificação ANCORD
              </li>
              <li>
                <ShieldCheck size={19} aria-hidden="true" /> Registro na CVM
              </li>
              <li>
                <MapPin size={19} aria-hidden="true" /> Online e em Volta Redonda, RJ
              </li>
            </ul>
          </div>
        </section>

        <section className="section section--base" aria-labelledby="problema">
          <div className="container problem-grid">
            <div>
              <p className="eyebrow">O seu momento</p>
              <h2 id="problema">
                Sua carteira acompanha <em>os seus planos?</em>
              </h2>
            </div>
            <ul className="concerns">
              {concerns.map(({ title, text }) => (
                <li key={title}>
                  <ArrowRight size={20} aria-hidden="true" />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="servicos" className="section section--surface" aria-labelledby="solucao">
          <div className="container">
            <div className="section-intro">
              <p className="eyebrow">O que a assessoria muda</p>
              <h2 id="solucao">
                Entenda suas opções. <em>Decida com clareza.</em>
              </h2>
              <p>
                A assessoria conecta o planejamento do seu patrimônio às alternativas da XP,
                considerando seus objetivos, prazos e perfil de investidor.
              </p>
            </div>
            <ul className="benefits">
              {benefits.map(({ key, title, text }) => {
                const Icon = icons[key];
                return (
                  <li key={key}>
                    <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section id="sobre" className="section section--deep" aria-labelledby="assessora">
          <div className="container about-grid">
            <figure className="about-portrait">
              <img
                src={import.meta.env.DEV ? "/leticia-2.png" : "/media/leticia-assessora-800.webp"}
                srcSet={
                  import.meta.env.DEV
                    ? undefined
                    : "/media/leticia-assessora-480.webp 480w, /media/leticia-assessora-800.webp 800w"
                }
                sizes="(min-width: 1000px) 430px, (min-width: 768px) 40vw, calc(100vw - 40px)"
                alt="Letícia Cristina no seu retrato profissional"
                width="800"
                height="1200"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="about-copy">
              <p className="eyebrow">Quem acompanha você</p>
              <h2 id="assessora">Letícia Cristina</h2>
              <p className="about-lead">
                A assessoria começa pelas suas perguntas e pelo que você quer construir.
              </p>
              <p>
                Letícia atua pela InvestSmart, escritório contratado pela XP Investimentos. O
                atendimento parte do seu momento e segue com explicações sobre as alternativas
                disponíveis, seus riscos e os próximos passos.
              </p>
              <ul className="about-details">
                <li>
                  <BadgeCheck size={19} aria-hidden="true" /> Certificação ANCORD e registro na CVM
                </li>
                <li>
                  <MapPin size={19} aria-hidden="true" /> Presencial em Volta Redonda e online em
                  todo o Brasil
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section section--base" aria-labelledby="depoimentos">
          <div className="container">
            <div className="section-intro">
              <p className="eyebrow">Mensagens de clientes</p>
              <h2 id="depoimentos">
                O que clientes dizem <em>sobre o atendimento.</em>
              </h2>
            </div>
            <div className="testimonials">
              {testimonials.map(({ quote, image, width, height, alt }) => (
                <article className="testimonial" key={image}>
                  <span className="quote-mark" aria-hidden="true">
                    “
                  </span>
                  <blockquote>{quote}</blockquote>
                  <details className="original-message">
                    <summary>
                      Ver mensagem no WhatsApp <Plus size={16} aria-hidden="true" />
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
          <div className="container process">
            <div className="section-intro">
              <p className="eyebrow">Como funciona</p>
              <h2 id="passos">
                O primeiro passo <em>é uma conversa.</em>
              </h2>
              <p>
                Traga a dúvida que está adiando sua próxima decisão. A conversa inicial é sem
                compromisso e ajuda você a saber o que vale olhar primeiro.
              </p>
            </div>
            <ol className="steps">
              {steps.map(({ title, text }, index) => (
                <li key={title}>
                  <span aria-hidden="true">0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <ContactLink className="button button--dark" />
          </div>
        </section>

        <section className="section section--base" aria-labelledby="perguntas">
          <div className="container faq-grid">
            <div>
              <p className="eyebrow">Perguntas frequentes</p>
              <h2 id="perguntas">
                O que saber <em>antes de conversar.</em>
              </h2>
            </div>
            <div className="faq">
              {questions.map(({ title, text }) => (
                <details key={title} name="faq">
                  <summary>
                    {title}
                    <Plus size={20} aria-hidden="true" />
                  </summary>
                  <p>{text}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section
          id="contato"
          className="section section--deep contact"
          aria-labelledby="contato-titulo"
        >
          <div className="container contact-grid">
            <div className="contact-copy">
              <p className="eyebrow">Conversa inicial sem compromisso</p>
              <h2 id="contato-titulo">
                Qual é o seu próximo <em>passo como investidor?</em>
              </h2>
              <p>
                Conte seu objetivo à Letícia e entenda como a assessoria pode ajudar na sua próxima
                decisão.
              </p>
            </div>
            <div className="contact-form">
              <LeadForm />
              <WhatsAppLink position="contact_direct" className="text-link">
                <MessageCircle size={18} aria-hidden="true" /> Já quer conversar? Abra o WhatsApp{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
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

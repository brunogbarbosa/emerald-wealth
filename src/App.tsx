import { ArrowUpRight, BadgeCheck, MapPin, MessageCircle, Plus } from "lucide-react";
import { whatsappLink } from "../shared/lead";
import { PrivacyControls } from "./PrivacyControls";
import { questions, situations, testimonials } from "./content";

function ContactButton({ position }: { position: "hero" | "closing" | "sticky" }) {
  return (
    <a
      className="button button--primary"
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      data-whatsapp={position}
    >
      <MessageCircle size={20} aria-hidden="true" />
      Chamar no WhatsApp
      <ArrowUpRight className="button-arrow" size={17} aria-hidden="true" />
    </a>
  );
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>

      <header className="site-header">
        <div className="container wordmark">
          <span className="wordmark-mark" aria-hidden="true">
            L·C
          </span>
          <div className="wordmark-copy">
            <span>Letícia Cristina</span>
            <strong>InvestSmart · XP Investimentos</strong>
          </div>
        </div>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero-copy">
            <p className="eyebrow">Assessoria de investimentos</p>
            <h1 id="hero-title">
              Entenda o que vale revisar nos seus <em>investimentos.</em>
            </h1>
            <p className="hero-description">
              Na primeira conversa, Letícia Cristina entende seu objetivo e explica o que faz
              sentido avaliar na sua carteira ou antes de começar a investir.
            </p>
            <div className="hero-action">
              <ContactButton position="hero" />
              <p>Conversa inicial sem compromisso</p>
            </div>
            <ul className="credentials">
              <li>
                <BadgeCheck size={17} aria-hidden="true" /> Certificação ANCORD · Registro na CVM
              </li>
              <li>
                <MapPin size={17} aria-hidden="true" /> Online em todo o Brasil
              </li>
            </ul>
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
                alt="Letícia Cristina, assessora de investimentos"
                width="853"
                height="1280"
                fetchPriority="high"
              />
            </picture>
            <figcaption>Letícia Cristina · Assessora de investimentos</figcaption>
          </figure>
        </section>

        <div className="section conversion-details">
          <div className="container conversion-grid">
            <section aria-labelledby="situacoes">
              <p className="eyebrow">Para a sua primeira conversa</p>
              <h2 id="situacoes">
                O que você quer <em>resolver?</em>
              </h2>
              <ul className="situations">
                {situations.map(({ title, text }) => (
                  <li key={title}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="relatos">
              <p className="eyebrow">Mensagens de clientes</p>
              <h2 id="relatos">Quem já conversou com a Letícia</h2>
              <div className="testimonials">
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
            </section>
          </div>
        </div>

        <section className="section faq-section" aria-labelledby="perguntas">
          <div className="container faq-grid">
            <h2 id="perguntas">Antes de chamar</h2>
            <div className="faq">
              {questions.map(({ title, text }) => (
                <details key={title} name="faq">
                  <summary>
                    {title} <Plus size={18} aria-hidden="true" />
                  </summary>
                  <p>{text}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contato" className="section contact" aria-labelledby="contato-titulo">
          <div className="container contact-grid">
            <div>
              <h2 id="contato-titulo">Qual é a sua dúvida sobre investimentos?</h2>
              <p>Abra o WhatsApp e mande uma mensagem para combinar a primeira conversa.</p>
            </div>
            <ContactButton position="closing" />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <p>
            Assessoria prestada pela InvestSmart, escritório contratado pela XP Investimentos CCTVM
            S.A. Investimentos envolvem riscos. Rentabilidade passada não garante rentabilidade
            futura. Ouvidoria XP Investimentos <a href="tel:08007223730">0800 722 3730</a>.
          </p>
          <PrivacyControls />
        </div>
      </footer>

      <aside className="mobile-contact" aria-label="Contato pelo WhatsApp" hidden>
        <ContactButton position="sticky" />
      </aside>
    </>
  );
}

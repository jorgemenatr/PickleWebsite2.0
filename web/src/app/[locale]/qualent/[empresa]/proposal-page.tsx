import Image from "next/image";
import { buildProposalWhatsAppLink, type Proposal } from "@/lib/qualent-proposals";
import { bricolage, figtree, caveat } from "./proposal-fonts";
import { ProposalChat } from "./proposal-chat";
import { ProposalReveal, StickyCta, REVEAL_BOOTSTRAP } from "./proposal-motion";
import s from "./proposal.module.css";

/*
 * The mobile-first Qualent proposal: one template for every company listed in
 * src/lib/qualent-proposals.ts. It is the first thing a company's HR team sees
 * after scanning the QR on the cake, almost always on a phone, so it is one
 * idea per section and a single call to action.
 *
 * The page stands alone: the site's header and footer are hidden for it (see
 * the :has() rule at the top of proposal.module.css). Only what differs between
 * companies comes from the data; the rest of the copy is shared and lives here.
 */

const MAIL_LINK =
  "mailto:john@picklellama.studio?subject=Qualent%20%E2%80%94%20conversaci%C3%B3n%20inicial";

function WhatsAppCta({ href }: { href: string }) {
  return (
    <a className={`${s.btn} ${s.btnCta}`} href={href} target="_blank" rel="noopener">
      <CtaLabel />
    </a>
  );
}

function CtaLabel() {
  return (
    <>
      <svg className={s.waIco} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6A8 8 0 1 1 21 12z" />
        <path
          className="fill"
          d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-.9-.4-1.6-1.1-2-2l.8-1-1-2z"
        />
      </svg>
      <span>Probarlo por WhatsApp</span>
    </>
  );
}

export function ProposalPage({ proposal }: { proposal: Proposal }) {
  const waLink = buildProposalWhatsAppLink(proposal);

  return (
    <div
      className={`${s.page} ${bricolage.variable} ${figtree.variable} ${caveat.variable}`}
      lang="es"
    >
      <script dangerouslySetInnerHTML={{ __html: REVEAL_BOOTSTRAP }} />
      <ProposalReveal />

      <a className={s.skip} href="#main">
        Saltar al contenido
      </a>

      {/* Minimal header: no site navigation */}
      <header className={s.top}>
        <div className={`${s.wrap} ${s.topInner}`}>
          <Image
            className={s.topLogo}
            src="/qualent/proposal/qualent-logo-white.webp"
            alt="Qualent"
            width={480}
            height={116}
            sizes="124px"
            priority
          />
          <p className={s.topBy}>un producto de PickleLlama Studio</p>
        </div>
      </header>

      <div id="main">
        {/* 1. Hero */}
        <section className={`${s.hero} ${s.dark}`} aria-labelledby="hero-title">
          <div className={s.heroGlow} aria-hidden="true" />
          <div className={`${s.wrap} ${s.heroInner}`}>
            <p className={`${s.eyebrow} ${s.reveal}`}>
              Preparado para {proposal.name} · un producto de PickleLlama Studio
            </p>
            <h1 id="hero-title" className={s.reveal}>
              Sus candidatos llegan completos.{" "}
              <span className={s.hl}>RRHH solo entrevista.</span>
            </h1>
            <p className={`${s.heroSub} ${s.reveal}`}>
              Qualent atiende, califica y agenda por WhatsApp a cada candidato, en cualquier
              plaza y a cualquier hora.
            </p>
            <div className={`${s.heroCta} ${s.reveal}`} data-hero-cta>
              <WhatsAppCta href={waLink} />
              <p className={s.cake}>
                Sí, el QR venía en un pastel. Esto es lo que queríamos que conocieran.
              </p>
              {proposal.whatsapp.qr ? (
                <figure className={s.qr}>
                  <Image
                    src={proposal.whatsapp.qr}
                    alt={`Código QR para abrir la conversación de ${proposal.vacancy} en WhatsApp`}
                    width={256}
                    height={256}
                  />
                  <figcaption>O escanéelo con otro teléfono.</figcaption>
                </figure>
              ) : null}
            </div>

            <ul className={`${s.facts} ${s.reveal}`} aria-label="En resumen">
              <li>
                <strong>Menos de 30 s</strong>
                <span>primera respuesta</span>
              </li>
              <li>
                <strong>24/7</strong>
                <span>sin turno de RRHH</span>
              </li>
              <li>
                <strong>INE, CURP y licencia</strong>
                <span>validadas automáticamente</span>
              </li>
            </ul>
          </div>
        </section>

        {/* 2. How it works */}
        <section className={`${s.section} ${s.light}`} aria-labelledby="how-title">
          <div className={s.wrap}>
            <h2 id="how-title" className={`${s.h2} ${s.reveal}`}>
              Así funciona
            </h2>
            <ol className={s.steps}>
              <li className={`${s.step} ${s.reveal}`}>
                <div className={s.stepBadge}>
                  <span className={s.stepIco}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6A8 8 0 1 1 21 12z" />
                      <path d="M8 12h.01M12 12h.01M16 12h.01" />
                    </svg>
                  </span>
                  <span className={s.stepNum} aria-hidden="true">
                    1
                  </span>
                </div>
                <h3>El candidato escribe por WhatsApp.</h3>
                <p>
                  Responde en segundos y en español sobre la vacante que le interesa. Sin apps
                  ni formularios.
                </p>
              </li>
              <li className={`${s.step} ${s.reveal}`}>
                <div className={s.stepBadge}>
                  <span className={s.stepIco}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <circle cx="9" cy="11" r="2" />
                      <path d="M6 16c.7-1.3 1.8-2 3-2s2.3.7 3 2M14 10h4M14 13h3" />
                    </svg>
                  </span>
                  <span className={s.stepNum} aria-hidden="true">
                    2
                  </span>
                </div>
                <h3>Qualent lo califica y valida.</h3>
                <p>
                  Pregunta lo que importa del puesto, pide INE, CURP y licencia, y los lee y
                  verifica automáticamente.
                </p>
              </li>
              <li className={`${s.step} ${s.reveal}`}>
                <div className={s.stepBadge}>
                  <span className={s.stepIco}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="16" rx="3" />
                      <path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" />
                    </svg>
                  </span>
                  <span className={s.stepNum} aria-hidden="true">
                    3
                  </span>
                </div>
                <h3>Se agenda la entrevista.</h3>
                <p>En la plaza que le corresponde. RRHH recibe solo candidatos completos.</p>
              </li>
            </ol>
          </div>
        </section>

        {/* 3. Demo conversation, written from a real vacancy of this company */}
        <section className={`${s.section} ${s.dark} ${s.demo}`} aria-labelledby="demo-title">
          <div className={`${s.wrap} ${s.demoGrid}`}>
            <header className={`${s.demoHead} ${s.reveal}`}>
              <h2 id="demo-title" className={s.h2}>
                Así lo vería un candidato
              </h2>
              <p className={s.kicker}>Conversación de ejemplo · vacante de {proposal.vacancy}</p>
            </header>

            <figure className={`${s.phone} ${s.reveal}`} aria-labelledby="demo-title">
              <div className={s.phoneBar}>
                <Image
                  className={s.phoneAvatar}
                  src="/qualent/proposal/favicon.png"
                  alt=""
                  width={40}
                  height={40}
                />
                <div>
                  <p className={s.phoneName}>Qualent</p>
                  <p className={s.phoneStatus}>en línea</p>
                </div>
              </div>
              <ProposalChat messages={proposal.conversation} />
              <div className={s.phoneInput} aria-hidden="true">
                <span>Mensaje</span>
                <span className={s.phoneSend}>
                  <svg viewBox="0 0 24 24">
                    <path d="M4 12l16-8-6 16-2.5-6.5z" />
                  </svg>
                </span>
              </div>
            </figure>

            <div className={`${s.demoAfter} ${s.reveal}`}>
              <p className={s.lead}>
                ¿Quieren verlo con sus propias vacantes? Las cargamos y les abrimos una
                conversación de prueba. Sin instalar nada: corre en el WhatsApp que ya usan.
              </p>
              <WhatsAppCta href={waLink} />
            </div>
          </div>
        </section>

        {/* 4. Why it pays */}
        <section className={`${s.section} ${s.light}`} aria-labelledby="why-title">
          <div className={`${s.wrap} ${s.whyGrid}`}>
            <div className={s.reveal}>
              <h2 id="why-title" className={s.h2}>
                El precio sale del ahorro, no de una licencia
              </h2>
              <p className={s.lead}>
                Sin cobro por licencia ni por usuario. Nuestro precio es una parte del ahorro
                que Qualent genere, y ustedes se quedan con la mitad del valor creado.
              </p>
            </div>
            <ul className={s.benefits}>
              <li className={s.reveal}>
                <span className={s.bIco}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6A8 8 0 1 1 21 12z" />
                    <path d="M9 12h6" />
                  </svg>
                </span>
                <p>Menos mensajes repetitivos que atender en Facebook y grupos.</p>
              </li>
              <li className={s.reveal}>
                <span className={s.bIco}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 21s-7-5.8-7-11a7 7 0 0 1 14 0c0 5.2-7 11-7 11z" />
                    <path d="M9.5 10l1.8 1.8L15 8" />
                  </svg>
                </span>
                <p>El mismo proceso en todas las plazas.</p>
              </li>
              <li className={s.reveal}>
                <span className={s.bIco}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M16 11l2 2 4-4" />
                  </svg>
                </span>
                <p>Candidatos completos, no conversaciones a medias.</p>
              </li>
            </ul>
          </div>
        </section>

        {/* 5. Proof: only when the company's data carries a real case or figure */}
        {proposal.proof && (
          <section
            className={`${s.section} ${s.light}`}
            id="prueba"
            aria-labelledby="proof-title"
          >
            <div className={s.wrap}>
              <h2 id="proof-title" className={s.h2}>
                {proposal.proof.title}
              </h2>
              <div className={s.proofCard}>
                <p className={s.proofNum}>{proposal.proof.figure}</p>
                <p className={s.lead}>{proposal.proof.caption}</p>
              </div>
            </div>
          </section>
        )}

        {/* 6. Close */}
        <section
          className={`${s.section} ${s.dark} ${s.close}`}
          aria-labelledby="close-title"
          data-close
        >
          <div className={`${s.wrap} ${s.closeInner}`}>
            <h2 id="close-title" className={`${s.h2} ${s.reveal}`}>
              Una conversación de 30 minutos
            </h2>
            <p className={`${s.lead} ${s.reveal}`}>
              Sin presentación de ventas. Revisamos cómo contratan hoy, calculamos cuánto se
              puede ahorrar y, si tiene sentido, definimos un piloto. Si no lo tiene, se los
              decimos.
            </p>
            <div className={`${s.closeActions} ${s.reveal}`}>
              <WhatsAppCta href={waLink} />
              <a className={s.mailLink} href={MAIL_LINK}>
                O agenden 30 minutos por correo
              </a>
            </div>

            <details className={`${s.limits} ${s.reveal}`}>
              <summary>
                <span>Lo que Qualent no resuelve</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <ul>
                <li>Estudios socioeconómicos y verificación de antecedentes.</li>
                <li>Exámenes médicos de ingreso (obligatorios y presenciales).</li>
                <li>Costos de capacitación.</li>
                <li>La rotación en sí: es compensación y operación, no software.</li>
              </ul>
            </details>
          </div>
        </section>
      </div>

      {/* 7. Minimal footer */}
      <footer className={s.foot}>
        <div className={s.wrap}>
          <p className={s.footBrand}>PickleLlama Studio</p>
          <p>
            Somos un estudio de software en Mérida. Desarrollamos y operamos Qualent.{" "}
            <a href="mailto:john@picklellama.studio">john@picklellama.studio</a>
          </p>
          <p className={s.footFine}>
            Nunca les pediremos contraseñas, datos bancarios ni pagos por este medio. No
            estamos afiliados a {proposal.formalName}; su nombre aparece solo para indicar a
            quién va dirigida esta propuesta.
          </p>
        </div>
      </footer>

      {/* Pinned call to action (phones only, after the hero) */}
      <StickyCta href={waLink}>
        <CtaLabel />
      </StickyCta>
    </div>
  );
}

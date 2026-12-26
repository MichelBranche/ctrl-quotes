import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, Command, GripVertical, Mail, MousePointer2, Bell, Eye, Undo2 } from "lucide-react";
import { PLAN_VAT_NOTE, YEARLY_LAUNCH_LINE, yearlySavingsLabel, teamSeatLimits } from "@/domain/plans";
import { LANDING_QUOTE_CODE, LANDING_SUPPORT_EMAIL, LANDING_TRIAL, TEMPLATE_UNLOCK_EURO, landingFaqs, landingPlans } from "@/domain/landing";
import { LandingMotion, landingBootScript } from "./motion";
import { LoginLink, StartCta } from "./cta";
import { PricingPlans } from "./pricing";
import { Faq } from "./faq";
import { PayChip } from "./brand-icons";
import { FooterWordmark } from "./footer-wordmark";
import { HeroStage } from "./hero-stage";
import { TemplateGallery } from "./template-gallery";
import quotes3d from "./assets/virgolette-3d.webp";
import personaHero from "./assets/persona-hero.webp";
import handPhone from "./assets/mano-telefono.webp";
import teamDesigner from "./assets/team-designer.webp";
import teamConsulente from "./assets/team-consulente.webp";
import teamFreelance from "./assets/team-freelance.webp";

const mockLines = [
  { name: "Analisi e strategia", price: "800,00" },
  { name: "UX/UI Design", price: "1.500,00" },
  { name: "Sviluppo sito web", price: "3.200,00" },
];

/** Splits a heading into masked lines for the rise-in animation. */
function Lines({ lines }: { lines: ReactNode[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span className="lp-line" key={i}>
          <span>{line}</span>
        </span>
      ))}
    </>
  );
}

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span className="lp-word" key={i}>
          {word}{" "}
        </span>
      ))}
    </>
  );
}

function Target() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="10" cy="10" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="10" cy="10" r="1.4" fill="currentColor" />
    </svg>
  );
}

function Sticker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`lp-sticker ${className}`}>
      <Target />
      {children}
    </span>
  );
}

function Badge({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`lp-badge ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="lp-badge-ring">
        <defs>
          <path id={`ring-${className || "a"}`} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text>
          <textPath href={`#ring-${className || "a"}`} startOffset="0" textLength="486" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="lp-badge-core">
        <svg viewBox="0 0 48 40" width="38" height="32">
          <path d="M4 22c0-9 5-16 14-19l2 4c-5 2-8 6-8 10h7v19H4V22Zm24 0c0-9 5-16 14-19l2 4c-5 2-8 6-8 10h7v19H28V22Z" fill="currentColor" />
        </svg>
      </span>
    </div>
  );
}

function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg className={`lp-squiggle lp-draw ${className}`} viewBox="0 0 180 120" fill="none" aria-hidden="true">
      <path d="M8 20c30-14 62 2 58 26-3 22-36 24-34 6 3-24 52-22 78-4 18 12 30 34 34 56" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M128 96l17 12 9-20" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Corner({ tone = "dark" }: { tone?: "dark" | "lime" | "white" | "violet" }) {
  return (
    <span className={`lp-corner is-${tone}`} aria-hidden="true">
      <ArrowUpRight size={22} strokeWidth={2.4} />
    </span>
  );
}

const marqueeA = ["Preventivi interattivi", "PDF A4", "Firma elettronica", "Acconto e saldo", "SDI e PEC", "Brand Kit", "Team"];
const marqueeB = ["Swiss Minimal", "Studio Editorial", "Editorial Atelier", "Corporate Executive", "Bold Impact", "Monolith", "Terra Forma", "Voltage Grid", "Botanical Editorial", "Neon Orbit", "Vulcano"];

function Band({ items, tone, reverse = false }: { items: string[]; tone: "lime" | "orange"; reverse?: boolean }) {
  const row = (hidden: boolean) => (
    <div className="lp-band-row" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <span key={item}>
          {item}
          <i>✺</i>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`lp-band is-${tone}${reverse ? " is-reverse" : ""}`}>
      <div className="lp-band-track">
        <div className="lp-band-inner">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
}

export function Landing() {
  const pricingPlans = landingPlans();
  return (
    <div className="lp" id="top">
      <script dangerouslySetInnerHTML={{ __html: landingBootScript }} />
      <LandingMotion />
      <a className="skip-link visually-hidden" href="#contenuto">
        Vai al contenuto
      </a>
      <div className="lp-page">
        {/* ---------------- HERO ---------------- */}
        <section className="lp-hero" aria-labelledby="lp-hero-title">
          <div className="lp-hero-bg" aria-hidden="true">
            <span className="lp-blob is-lime" />
            <span className="lp-blob is-orange" />
            <span className="lp-blob is-blue" />
            <span className="lp-grid" />
            <span className="lp-noise" />
          </div>
          <header className="lp-nav">
            <a href="#top" className="lp-nav-logo" aria-label="CTRL® Quotes, torna su">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo.png" alt="" width={150} height={33} />
            </a>
            <nav aria-label="Sezioni">
              <a href="#funzionalita">Funzionalità</a>
              <a href="#template">Template</a>
              <a href="#come-funziona">Come funziona</a>
              <a href="#prezzi">Prezzi</a>
              <a href="#faq">FAQ</a>
            </nav>
            <div className="lp-nav-actions">
              <LoginLink />
              <StartCta label="Prova gratis" className="lp-btn lp-btn-lime lp-btn-sm" icon={false} />
            </div>
          </header>

          <div className="lp-hero-inner" id="contenuto">
            <div className="lp-hero-copy">
              <p className="lp-hero-kicker">
                <span className="lp-dot" /> {LANDING_TRIAL}, senza carta
              </p>
              <h1 id="lp-hero-title">
                <span className="lp-line">
                  <span>Preventivi</span>
                </span>
                <span className="lp-line">
                  <span>che</span>
                </span>
                <span className="lp-line lp-line-mark">
                  <span>
                    <span className="lp-mark">convincono</span>
                  </span>
                </span>
              </h1>
              <p className="lp-hero-sub">
                Crea preventivi con il tuo brand, mandali con un link e lascia che il cliente li <b>legga</b>, li <b>firmi</b> e li <b>paghi</b> online.
                IVA, forfettario, SDI e PEC già in ordine.
              </p>
              <div className="lp-hero-actions">
                <StartCta label="Inizia la prova gratuita" />
                <a href="#come-funziona" className="lp-btn lp-btn-ghost">
                  Guarda come funziona
                </a>
              </div>
              <ul className="lp-hero-proof">
                <li>
                  <Check size={15} strokeWidth={3} /> Nessuna carta richiesta
                </li>
                <li>
                  <Check size={15} strokeWidth={3} /> Il cliente non si registra
                </li>
                <li>
                  <Check size={15} strokeWidth={3} /> PDF A4 senza watermark
                </li>
              </ul>
            </div>
            <HeroStage />
          </div>
          <Squiggle className="lp-squiggle-hero" />
        </section>

        {/* ---------------- BANDS ---------------- */}
        <div className="lp-bands" aria-hidden="true">
          <Band items={marqueeA} tone="lime" />
          <Band items={marqueeB} tone="orange" reverse />
        </div>

        {/* ---------------- MANIFESTO ---------------- */}
        <section className="lp-manifesto" aria-label="Perché CTRL® Quotes">
          <div className="lp-wrap">
            <p className="lp-eyebrow">
              <span>01</span> Perché
            </p>
            <p className="lp-manifesto-text">
              <Words text="Basta PDF allegati che nessuno apre e mail che restano senza risposta." />{" "}
              <em className="lp-serif">
                <Words text="Un preventivo" />
              </em>{" "}
              <Words text="si legge, si" />{" "}
              <em className="lp-serif">
                <Words text="firma" />
              </em>{" "}
              <Words text="e si paga in un unico posto." />{" "}
              <em>
                <Words text="Tu sai sempre a che punto è." />
              </em>
            </p>
          </div>
        </section>

        {/* ---------------- FEATURES BENTO ---------------- */}
        <section className="lp-features" id="funzionalita" aria-labelledby="lp-feat-title">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <p className="lp-eyebrow">
                <span>02</span> Funzionalità
              </p>
              <h2 id="lp-feat-title" className="lp-display" data-split="">
                <Lines lines={["Tutto quello", <>che serve per <em className="lp-serif">vendere</em></>]} />
              </h2>
            </div>

            <div className="lp-bento">
              <article className="lp-tile is-dark is-editor" data-reveal="">
                <div className="lp-tile-text">
                  <p className="lp-tile-tag">Editor</p>
                  <h3>Doppio editor, versioni e undo</h3>
                  <p>Lavori a moduli o direttamente sulla pagina. Ogni modifica si può annullare, e quando la bozza è pronta salvi una versione.</p>
                </div>
                <div className="lp-editor-ui" data-bento-ui="" aria-hidden="true">
                  <div className="lp-editor-chrome">
                    <span>Studio Esempio</span>
                    <small>{LANDING_QUOTE_CODE}</small>
                    <em>Bozza</em>
                  </div>
                  <div className="lp-seg">
                    <span className="is-on">Moduli</span>
                    <span>Visuale</span>
                  </div>
                  <ul>
                    {["Copertina", "Introduzione", "Servizi e prezzi", "Tempistiche", "Condizioni", "Firma"].map((block, i) => (
                      <li key={block} className={i === 2 ? "is-active" : undefined} style={{ ["--i" as string]: i }}>
                        <GripVertical size={16} />
                        <span>{block}</span>
                        <i>{String(i + 1).padStart(2, "0")}</i>
                      </li>
                    ))}
                  </ul>
                  <p className="lp-editor-meta">
                    <Undo2 size={14} /> Ctrl+Z · versione 3 salvata
                  </p>
                </div>
                <Badge text="MODULI ✺ VISUALE ✺ VERSIONI ✺ " className="lp-badge-editor" />
              </article>

              <article className="lp-tile is-lime is-link" data-reveal="">
                <div className="lp-tile-text">
                  <p className="lp-tile-tag">Link cliente</p>
                  <h3>Un link, il cliente legge e firma</h3>
                  <p>Il cliente apre il link privato, legge, scarica il PDF e firma con consenso esplicito. Niente account, niente stampe.</p>
                </div>
                <div className="lp-phone" data-bento-ui="" aria-hidden="true">
                  <Image src={handPhone} alt="" sizes="(max-width: 899px) 70vw, 320px" className="lp-phone-img" />
                  <div className="lp-phone-screen">
                    <p className="lp-phone-url">quotes.ctrlagency.dev</p>
                    <div className="lp-phone-head">
                      <span className="lp-mock-logo">SE</span>
                      <span>
                        <b>Studio Esempio</b>
                        <small>{LANDING_QUOTE_CODE}</small>
                      </span>
                    </div>
                    <p className="lp-phone-title">Nuovo sito web</p>
                    <ul className="lp-phone-lines">
                      {mockLines.map((line) => (
                        <li key={line.name}>
                          <span>{line.name}</span>
                          <b>€ {line.price}</b>
                        </li>
                      ))}
                    </ul>
                    <p className="lp-phone-total">
                      Totale <b>€ 5.500,00</b>
                    </p>
                    <span className="lp-accept-btn">
                      <span className="is-idle">Firma</span>
                      <span className="is-done">
                        <Check size="1.1em" strokeWidth={3} /> Firmato
                      </span>
                    </span>
                    <MousePointer2 className="lp-accept-cursor" size={22} fill="#111" />
                  </div>
                </div>
              </article>

              <article className="lp-tile is-white is-pdf" data-reveal="">
                <div className="lp-tile-text">
                  <p className="lp-tile-tag">PDF A4</p>
                  <h3>Stesso foglio, sul web e in PDF</h3>
                  <p>Parità pixel-perfect tra pagina e PDF A4. Nessun watermark sul documento inviato.</p>
                </div>
                <div className="lp-pdf-stack" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/landing/tpl-corporate-2.webp" alt="" width={320} height={452} loading="lazy" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/landing/tpl-corporate.webp" alt="" width={320} height={452} loading="lazy" />
                  <span className="lp-pdf-tag">A4</span>
                </div>
              </article>

              <article className="lp-tile is-violet is-pay" data-reveal="">
                <div className="lp-tile-text">
                  <p className="lp-tile-tag">Firma e pagamenti</p>
                  <h3>Firma, acconto e saldo con Stripe</h3>
                </div>
                <div className="lp-pay-ui" data-bento-ui="" aria-hidden="true">
                  <p className="lp-pay-ui-kicker">Cliente Esempio · {LANDING_QUOTE_CODE}</p>
                  <ol>
                    <li className="is-done">Firma tracciata</li>
                    <li className="is-now">Acconto 30% · Stripe</li>
                    <li>Saldo a consegna</li>
                  </ol>
                </div>
                <ul className="lp-pay-list">
                  <li>
                    <PayChip brand="stripe" label="Stripe" className="is-inline" /> Acconto e saldo con carta
                  </li>
                  <li>
                    <PayChip brand="iban" label="IBAN" className="is-inline" /> Bonifico IBAN
                  </li>
                  <li>
                    <PayChip brand="paypal" label="PayPal" className="is-inline" /> PayPal
                  </li>
                </ul>
                <p className="lp-tile-foot">La firma resta tracciata. Stripe Connect versa sul tuo conto.</p>
              </article>

              <article className="lp-tile is-white is-pro" data-reveal="">
                <div className="lp-tile-text">
                  <p className="lp-tile-tag">Produttività</p>
                  <h3>Scorciatoie da lavoro vero</h3>
                </div>
                <div className="lp-cmdk" data-bento-ui="" aria-hidden="true">
                  <div className="lp-cmdk-bar">
                    <Command size={14} />
                    <span>Cerca o crea…</span>
                    <kbd>⌘K</kbd>
                  </div>
                  <ul>
                    <li className="is-on">Nuovo preventivo</li>
                    <li>Apri Cliente Esempio</li>
                    <li>Passa al tema scuro</li>
                  </ul>
                  <div className="lp-theme-toggle">
                    <span>Tema</span>
                    <i />
                    <b>Scuro</b>
                  </div>
                </div>
                <p className="lp-tile-foot">Palette comandi, bozza in un clic e tema scuro nell&apos;app.</p>
              </article>

              <article className="lp-tile is-dark is-chart" data-reveal="">
                <span className="lp-notch" />
                <Corner tone="lime" />
                <div className="lp-tile-text">
                  <p className="lp-tile-tag">Grafici</p>
                  <h3>Vedi come va, a colpo d&apos;occhio</h3>
                  <p>Preventivi inviati, accettati e importi nella panoramica, con grafici che si aggiornano da soli.</p>
                </div>
                <svg className="lp-chart" viewBox="0 0 320 150" aria-hidden="true">
                  {[46, 70, 58, 92, 80, 112, 98, 130].map((h, i) => (
                    <rect key={i} className="lp-chart-bar" x={8 + i * 39} y={140 - h} width="26" height={h} rx="8" fill={i === 7 ? "#C6FF3D" : i % 2 ? "#5A3BFF" : "rgba(255,255,255,.16)"} />
                  ))}
                  <line x1="0" y1="140.5" x2="320" y2="140.5" stroke="rgba(255,255,255,.18)" />
                </svg>
              </article>

              <article className="lp-tile is-orange is-team" data-reveal="">
                <div className="lp-tile-text">
                  <p className="lp-tile-tag">Team</p>
                  <h3>Lavora con il tuo team</h3>
                </div>
                <div className="lp-team-av" aria-hidden="true">
                  {[teamDesigner, teamConsulente, teamFreelance].map((src, i) => (
                    <span key={i} className={`lp-av is-photo is-${i}`}>
                      <Image src={src} alt="" sizes="96px" />
                    </span>
                  ))}
                  <span className="lp-av is-3">+</span>
                </div>
                <p className="lp-tile-foot">
                  Starter {teamSeatLimits.starter} · Pro {teamSeatLimits.pro} · Business illimitati
                </p>
              </article>

              <article className="lp-tile is-paper is-tax" data-reveal="">
                <div className="lp-tile-text">
                  <p className="lp-tile-tag">Fisco e B2B italiano</p>
                  <h3>
                    I conti tornano, <em>sempre</em>
                  </h3>
                  <p>P.IVA, Codice SDI e PEC sul cliente azienda. Totali al centesimo, regime per regime.</p>
                </div>
                <div className="lp-fiscal-card" data-bento-ui="">
                  <p>
                    <span>Cliente</span>
                    <b>Cliente Esempio Srl</b>
                  </p>
                  <ul className="lp-chips" aria-label="Dati B2B e voci fiscali">
                    {["P.IVA 01234567890", "SDI M5UXCR1", "PEC amministrazione@cliente.it", "IVA ordinaria", "Regime forfettario", "Ritenuta d'acconto", "Imposta di bollo"].map((chip) => (
                      <li key={chip}>{chip}</li>
                    ))}
                  </ul>
                </div>
              </article>

              <article className="lp-tile is-blue is-notify" data-reveal="">
                <div className="lp-tile-text">
                  <p className="lp-tile-tag">Notifiche</p>
                  <h3>Sai quando lo apre</h3>
                  <p>Una notifica quando il cliente apre il preventivo, quando firma e quando paga acconto o saldo.</p>
                </div>
                <ul className="lp-notify-list" aria-hidden="true">
                  <li>
                    <Eye size={16} /> Preventivo aperto
                  </li>
                  <li>
                    <Check size={16} strokeWidth={3} /> Preventivo firmato
                  </li>
                  <li>
                    <Bell size={16} /> Pagamento ricevuto
                  </li>
                </ul>
              </article>
            </div>

            <ul className="lp-trust" aria-label="Conformità e prodotto">
              <li>P.IVA, SDI e PEC</li>
              <li>Forfettario, ordinario, ritenuta, bollo</li>
              <li>Firma tracciata con consenso</li>
              <li>Acconto e saldo Stripe</li>
              <li>Web e PDF A4 identici</li>
              <li>Zero watermark</li>
            </ul>
          </div>
        </section>

        {/* ---------------- TEMPLATES ---------------- */}
        <section className="lp-tpl" id="template" aria-labelledby="lp-tpl-title">
          <div className="lp-tpl-bg" aria-hidden="true">
            <span className="lp-blob is-violet" />
            <span className="lp-blob is-lime-soft" />
            <span className="lp-grid is-dark" />
          </div>
          <div className="lp-wrap lp-tpl-inner">
            <div className="lp-tpl-head">
              <p className="lp-eyebrow is-light">
                <span>03</span> Template
              </p>
              <h2 id="lp-tpl-title" className="lp-display" data-split="">
                <Lines lines={[<>Undici <em className="lp-serif">copertine</em></>, "già pronte"]} />
              </h2>
              <p className="lp-tpl-lead">
                Starter e la prova includono Swiss Minimal e Studio Editorial. Pro ne include 5. Business tutti gli 11, anche i prossimi.
                Fuori piano sblocchi un template per {TEMPLATE_UNLOCK_EURO} € una tantum, senza vincolo.
              </p>
            </div>
            <TemplateGallery />
          </div>
        </section>

        {/* ---------------- HOW IT WORKS ---------------- */}
        <section className="lp-steps" id="come-funziona" aria-labelledby="lp-steps-title">
          <div className="lp-wrap">
            <div className="lp-section-head is-row">
              <div>
                <p className="lp-eyebrow">
                  <span>04</span> Come funziona
                </p>
                <h2 id="lp-steps-title" className="lp-display" data-split="">
                  <Lines lines={["Tre passi,", <>poi <em className="lp-serif">firmano</em></>]} />
                </h2>
              </div>
              <Squiggle className="lp-squiggle-steps" />
            </div>
            <ol className="lp-step-grid">
              <li className="lp-step is-lime" data-reveal="">
                <span className="lp-step-num">01</span>
                <h3>Imposta il tuo brand</h3>
                <p>Logo, colori, dati fiscali e catalogo dei servizi. Lo fai una volta, all&apos;inizio, in pochi passaggi guidati.</p>
                <Sticker className="lp-sticker-step">Una volta sola</Sticker>
              </li>
              <li className="lp-step is-violet" data-reveal="">
                <span className="lp-step-num">02</span>
                <h3>Componi il preventivo</h3>
                <p>Scegli cliente e servizi, sistema i moduli o lavora nell&apos;editor visuale. Prezzi e imposte si calcolano da soli.</p>
                <Sticker className="lp-sticker-step">Template del piano</Sticker>
              </li>
              <li className="lp-step is-orange" data-reveal="">
                <span className="lp-step-num">03</span>
                <h3>Invia, firma e incassa</h3>
                <p>Mandi il link per email o lo copi dove vuoi. Il cliente firma online e paga acconto o totale con IBAN, PayPal o Stripe.</p>
                <Sticker className="lp-sticker-step">Notifiche in tempo reale</Sticker>
              </li>
            </ol>
          </div>
        </section>

        {/* ---------------- PRICING ---------------- */}
        <section className="lp-pricing" id="prezzi" aria-labelledby="lp-price-title">
          <div className="lp-pricing-bg" aria-hidden="true">
            <span className="lp-blob is-lime" />
            <span className="lp-blob is-orange" />
            <span className="lp-grid" />
            <span className="lp-noise" />
          </div>
          <div className="lp-wrap">
            <div className="lp-section-head is-center">
              <p className="lp-eyebrow is-light">
                <span>05</span> Prezzi
              </p>
              <h2 id="lp-price-title" className="lp-display" data-split="">
                <Lines lines={["Prezzi chiari,", <><em className="lp-serif">{LANDING_TRIAL}</em></>]} />
              </h2>
            </div>
            <PricingPlans
              plans={pricingPlans}
              savingsLabel={yearlySavingsLabel}
              launchLine={YEARLY_LAUNCH_LINE}
              trialLine={`Ogni account parte con ${LANDING_TRIAL} ai limiti del Piano Starter. Nessuna carta per iniziare, l'abbonamento parte solo se lo attivi. Un template fuori piano si sblocca per ${TEMPLATE_UNLOCK_EURO} € una tantum. ${PLAN_VAT_NOTE}`}
              ctas={{
                starter: <StartCta label="Prova gratis" className="lp-btn lp-btn-dark lp-btn-block" />,
                pro: <StartCta label="Inizia con Pro" className="lp-btn lp-btn-dark lp-btn-block" />,
                business: <StartCta label="Inizia con la prova" className="lp-btn lp-btn-lime lp-btn-block" />,
              }}
            />
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section className="lp-faq" id="faq" aria-labelledby="lp-faq-title">
          <div className="lp-wrap lp-faq-grid">
            <div className="lp-faq-side">
              <p className="lp-eyebrow">
                <span>06</span> FAQ
              </p>
              <h2 id="lp-faq-title" className="lp-display is-sm" data-split="">
                <Lines lines={["Domande", <><em className="lp-serif">frequenti</em></>]} />
              </h2>
              <p className="lp-faq-lead">
                Non trovi la risposta? Scrivici a <a href={`mailto:${LANDING_SUPPORT_EMAIL}`}>{LANDING_SUPPORT_EMAIL}</a>.
              </p>
              <Badge text="RISPOSTE CHIARE ✺ ZERO SORPRESE ✺ " className="lp-badge-faq" />
            </div>
            <Faq items={landingFaqs} />
          </div>
        </section>

        {/* ---------------- FINAL CTA ---------------- */}
        <section className="lp-final" aria-labelledby="lp-final-title">
          <div className="lp-final-bg" aria-hidden="true">
            <span className="lp-grid is-dark" />
            <span className="lp-blob is-violet-soft" />
          </div>
          <div className="lp-final-art" aria-hidden="true">
            <span className="lp-final-shape" />
            <div className="lp-final-persona" data-speed="0.35">
              <Image src={personaHero} alt="" sizes="(max-width: 899px) 60vw, 520px" loading="lazy" />
            </div>
            <div className="lp-final-quotes" data-speed="1.1">
              <Image src={quotes3d} alt="" sizes="(max-width: 899px) 30vw, 240px" loading="lazy" />
            </div>
          </div>
          <div className="lp-wrap lp-final-inner">
            <Sticker className="lp-sticker-final">Pronto in pochi minuti</Sticker>
            <h2 id="lp-final-title" className="lp-display is-xl" data-split="">
              <Lines lines={["Il prossimo", <>preventivo <em className="lp-serif">convince</em></>]} />
            </h2>
            <p>
              Prova CTRL® Quotes per {LANDING_TRIAL}, con i limiti del Piano Starter. Senza carta.
            </p>
            <div className="lp-final-actions">
              <StartCta label="Crea il tuo account" className="lp-btn lp-btn-dark lp-btn-lg" />
            </div>
            <Badge text="7 GIORNI GRATIS ✺ SENZA CARTA ✺ CTRL® QUOTES ✺ " className="lp-badge-final" />
          </div>
        </section>

        {/* ---------------- FOOTER ---------------- */}
        <footer className="lp-footer">
          <div className="lp-wrap lp-footer-inner">
            <div className="lp-footer-brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo.png" alt="CTRL® Quotes" width={150} height={33} loading="lazy" />
              <p>Preventivi interattivi per freelance, studi e piccole imprese.</p>
              <a className="lp-footer-mail" href={`mailto:${LANDING_SUPPORT_EMAIL}`}>
                <Mail size={16} /> {LANDING_SUPPORT_EMAIL}
              </a>
            </div>
            <nav aria-label="Link legali" className="lp-footer-links">
              <a href="/privacy">Privacy</a>
              <a href="/termini">Termini</a>
              <a href="/privacy#cookie">Cookie</a>
              <a href="/login">Accedi</a>
            </nav>
          </div>
          <div className="lp-wrap lp-footer-bottom">
            <span>© CTRL® Quotes</span>
            <a href="https://www.ctrlagency.dev" target="_blank" rel="noopener">
              by CTRL® Agency <ArrowUpRight size={14} />
            </a>
          </div>
          <FooterWordmark />
        </footer>
      </div>
    </div>
  );
}

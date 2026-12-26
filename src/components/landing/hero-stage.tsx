"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, FileDown, PenLine, Wallet } from "lucide-react";
import { cn } from "@/lib/cn";
import { LANDING_QUOTE_CODE } from "@/domain/landing";
import { templateInfo, type TemplateKey } from "@/domain/templates";
import { PayChip } from "./brand-icons";
import quotes3d from "./assets/virgolette-3d.webp";

const mockLines = [
  { name: "Analisi e strategia", price: "800,00" },
  { name: "UX/UI Design", price: "1.500,00" },
  { name: "Sviluppo sito web", price: "3.200,00" },
];

const steps = [
  { id: "editor", label: "1. Editor" },
  { id: "link", label: "2. Link cliente" },
  { id: "pay", label: "3. Firma & Pagamento" },
] as const;

type StepId = (typeof steps)[number]["id"];

const heroTemplates: TemplateKey[] = ["terra", "bold", "minimal", "editorial", "neon"];

export function HeroStage() {
  const [step, setStep] = useState<StepId>("link");
  const [template, setTemplate] = useState<TemplateKey>("terra");
  const info = templateInfo[template];

  return (
    <div className="lp-hero-stage">
      <div className="lp-stage-shell">
        <div className="lp-stage-toolbar">
          <div className="lp-hero-tabs" role="tablist" aria-label="Flusso del preventivo">
            {steps.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`lp-hero-tab-${item.id}`}
                aria-selected={step === item.id}
                aria-controls="lp-hero-panel"
                className={cn(step === item.id && "is-on")}
                onClick={() => setStep(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="lp-hero-switch" role="group" aria-label="Cambia template">
            {heroTemplates.map((key) => (
              <button key={key} type="button" aria-pressed={template === key} className={cn(template === key && "is-on")} onClick={() => setTemplate(key)}>
                {templateInfo[key].name}
              </button>
            ))}
          </div>
        </div>

        <div className="lp-stage-art" id="lp-hero-panel" role="tabpanel" aria-labelledby={`lp-hero-tab-${step}`}>
          <div className="lp-float lp-float-quotes" data-depth="2.2">
            <Image src={quotes3d} alt="" sizes="(max-width: 899px) 40vw, 220px" priority />
          </div>
          <span className="lp-hero-quote-mark" aria-hidden="true">
            ”
          </span>

          <div className="lp-float lp-float-cover" data-depth="0.6">
            <div className="lp-bob" style={{ animationDelay: "-2s" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={template} className="lp-stage-swap" src={`/landing/tpl-${template}.webp`} alt={`Anteprima del template ${info.name}`} width={320} height={452} fetchPriority="high" />
            </div>
          </div>

          <div className="lp-float lp-float-quote" data-depth="1">
            <div className="lp-bob">
              <div className="lp-mock">
                <div className="lp-mock-bar">
                  <span />
                  <span />
                  <span />
                  <p>{step === "editor" ? "Editor · Studio Esempio" : "quotes.ctrlagency.dev/q/…"}</p>
                </div>
                <div className="lp-mock-body lp-stage-swap" key={step}>
                  {step === "editor" ? <EditorPane /> : null}
                  {step === "link" ? <LinkPane /> : null}
                  {step === "pay" ? <PayPane /> : null}
                </div>
              </div>
            </div>
          </div>

          <div className="lp-float lp-float-accepted" data-depth="1.6">
            <div className="lp-bob" style={{ animationDelay: "-1s" }}>
              <div className="lp-toast is-lime">
                <span className="lp-toast-ico">
                  <Check size="1.1em" strokeWidth={3} />
                </span>
                <div>
                  <p>Preventivo accettato</p>
                  <span>Cliente Esempio · adesso</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lp-float lp-float-paid" data-depth="2">
            <div className="lp-bob" style={{ animationDelay: "-3s" }}>
              <div className="lp-toast is-glass">
                <span className="lp-toast-ico is-orange">
                  <Wallet size="1.1em" strokeWidth={2.4} />
                </span>
                <div>
                  <p>Acconto ricevuto</p>
                  <span>Stripe · IBAN · PayPal</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lp-float lp-float-chips" data-depth="2.6">
            <PayChip brand="stripe" label="Stripe" className="is-a" />
            <PayChip brand="iban" label="IBAN" className="is-c" />
          </div>
        </div>
      </div>
    </div>
  );
}

function EditorPane() {
  return (
    <>
      <div className="lp-mock-head">
        <span className="lp-mock-logo">SE</span>
        <div>
          <p className="lp-mock-from">Studio Esempio</p>
          <p className="lp-mock-num">Preventivo {LANDING_QUOTE_CODE}</p>
        </div>
        <span className="lp-mock-chip">Bozza</span>
      </div>
      <p className="lp-mock-title">Nuovo sito web</p>
      <p className="lp-mock-for">Bozza salvata · moduli e visuale</p>
      <ul className="lp-mock-lines">
        {["Copertina", "Servizi e prezzi", "Condizioni", "Firma"].map((block) => (
          <li key={block}>
            <span>{block}</span>
            <b>Modulo</b>
          </li>
        ))}
      </ul>
      <div className="lp-mock-cta">
        <span className="lp-mock-accept">Salva versione</span>
        <span className="lp-mock-pdf">Ctrl+Z</span>
      </div>
    </>
  );
}

function LinkPane() {
  return (
    <>
      <div className="lp-mock-head">
        <span className="lp-mock-logo">SE</span>
        <div>
          <p className="lp-mock-from">Studio Esempio</p>
          <p className="lp-mock-num">Preventivo {LANDING_QUOTE_CODE}</p>
        </div>
        <span className="lp-mock-chip">Da firmare</span>
      </div>
      <p className="lp-mock-title">Nuovo sito web</p>
      <p className="lp-mock-for">Proposta per Cliente Esempio</p>
      <ul className="lp-mock-lines">
        {mockLines.map((line) => (
          <li key={line.name}>
            <span>{line.name}</span>
            <b>€ {line.price}</b>
          </li>
        ))}
      </ul>
      <div className="lp-mock-total">
        <span>Totale imponibile</span>
        <b>€ 5.500,00</b>
      </div>
      <div className="lp-mock-cta">
        <span className="lp-mock-accept">
          <Check size="1em" strokeWidth={3} /> Firma preventivo
        </span>
        <span className="lp-mock-pdf">
          <FileDown size="1em" /> PDF
        </span>
      </div>
    </>
  );
}

function PayPane() {
  return (
    <>
      <div className="lp-mock-head">
        <span className="lp-mock-logo">SE</span>
        <div>
          <p className="lp-mock-from">Studio Esempio</p>
          <p className="lp-mock-num">Preventivo {LANDING_QUOTE_CODE}</p>
        </div>
        <span className="lp-mock-chip">Firmato</span>
      </div>
      <p className="lp-mock-title">Firma e acconto</p>
      <p className="lp-mock-for">Consenso esplicito, poi Stripe</p>
      <div className="lp-mock-sign">
        <PenLine size="1.1em" />
        <span>Firma di Cliente Esempio</span>
      </div>
      <ul className="lp-mock-lines">
        <li>
          <span>Acconto 30%</span>
          <b>€ 1.650,00</b>
        </li>
        <li>
          <span>Saldo a consegna</span>
          <b>€ 3.850,00</b>
        </li>
      </ul>
      <div className="lp-mock-cta">
        <span className="lp-mock-accept">Paga acconto con Stripe</span>
      </div>
    </>
  );
}

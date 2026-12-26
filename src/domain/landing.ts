import {
  PLAN_VAT_NOTE,
  PLAN_VAT_PERCENT,
  TRIAL_DURATION_DAYS,
  maxYearlyDiscountPercent,
  planIds,
  planYearlyPriceCents,
  plans,
  quoteSendDailyLimitLabel,
  teamSeatLimitLabel,
  teamSeatLimits,
  yearlyUndiscountedCents,
  type PlanId,
} from "@/domain/plans";
import { SITE_URL } from "@/domain/site";
import { planIncludesTemplate, TEMPLATE_UNLOCK_AMOUNT_CENTS } from "@/domain/template-entitlements";
import { templateInfo, templateKeys, type TemplateKey } from "@/domain/templates";

export const LANDING_TRIAL = `${TRIAL_DURATION_DAYS} giorni gratis`;
export const LANDING_SUPPORT_EMAIL = "hello@ctrlagency.dev";
export const LANDING_QUOTE_CODE = "PRE-2026-001";
export const TEMPLATE_UNLOCK_EURO = TEMPLATE_UNLOCK_AMOUNT_CENTS / 100;

export const landingMoods = ["tutti", "minimal", "editorial", "bold", "tech", "corporate"] as const;
export type LandingMood = (typeof landingMoods)[number];

export const landingMoodLabels: Record<LandingMood, string> = {
  tutti: "Tutti",
  minimal: "Minimal",
  editorial: "Editorial",
  bold: "Bold",
  tech: "Tech",
  corporate: "Corporate",
};

/** Each of the 11 templates belongs to exactly one mood besides Tutti. */
export const landingTemplateMood: Record<TemplateKey, Exclude<LandingMood, "tutti">> = {
  minimal: "minimal",
  studio: "minimal",
  monolith: "minimal",
  editorial: "editorial",
  terra: "editorial",
  botanical: "editorial",
  bold: "bold",
  vulcano: "bold",
  voltage: "tech",
  neon: "tech",
  corporate: "corporate",
};

export const landingTemplateOrder: TemplateKey[] = [...templateKeys];

export function landingTemplateBadge(key: string): string {
  if (planIncludesTemplate("starter", key)) return "Incluso in Starter";
  if (planIncludesTemplate("pro", key)) return "Incluso in Pro";
  return `Business o ${TEMPLATE_UNLOCK_EURO} € una tantum`;
}

export function landingTemplateUseCase(key: TemplateKey): string {
  return templateInfo[key].description;
}

export type LandingFaq = { q: string; a: string };

export const landingFaqs: LandingFaq[] = [
  {
    q: "Serve la carta di credito per provarlo?",
    a: `No. Ti registri e hai ${LANDING_TRIAL} con i limiti del Piano Starter, senza inserire una carta. Scegli un abbonamento solo se vuoi continuare.`,
  },
  {
    q: "Cosa succede quando finisce la prova?",
    a: "I tuoi preventivi, clienti e servizi restano dove sono. Per continuare a modificarli e inviarne di nuovi scegli il Piano Starter, Pro o Business, mensile o annuale.",
  },
  {
    q: "Il mio cliente deve registrarsi?",
    a: "No. Riceve un link privato, legge il preventivo da telefono o computer, scarica il PDF e lo accetta online. Tu ricevi una notifica quando lo apre e quando decide.",
  },
  {
    q: "Come vengo pagato?",
    a: "Scegli tu i metodi nelle impostazioni: bonifico con il tuo IBAN, PayPal oppure carta tramite Stripe. Con Stripe Connect gli incassi arrivano direttamente sul tuo conto, non passano da noi. Puoi chiedere un acconto e poi il saldo.",
  },
  {
    q: "Gestisce IVA, forfettario e ritenuta?",
    a: "Sì. Imposti il profilo fiscale del workspace (ordinario, forfettario o estero) e i totali si calcolano da soli, con ritenuta d'acconto e nota sull'imposta di bollo quando servono. Per i clienti azienda raccogli P.IVA, Codice SDI e PEC. Le regole vanno sempre confermate con il tuo commercialista.",
  },
  {
    q: "Quali template sono inclusi nel piano?",
    a: `Starter e la prova di ${TRIAL_DURATION_DAYS} giorni includono Swiss Minimal e Studio Editorial. Pro include i 5 template originali. Business include tutti gli 11, anche quelli futuri. Un template fuori piano si sblocca per ${TEMPLATE_UNLOCK_EURO} € una tantum, senza vincolo: resta tuo anche se cambi piano.`,
  },
  {
    q: "Posso lavorare con il mio team?",
    a: `Sì. Inviti le persone nel workspace: ${teamSeatLimits.starter} posto con Starter, fino a ${teamSeatLimits.pro} con Pro e posti illimitati con Business.`,
  },
  {
    q: "I prezzi includono l'IVA?",
    a: `No, i prezzi dei piani sono IVA esclusa. L'IVA al ${PLAN_VAT_PERCENT}% si aggiunge al momento del pagamento e la trovi in fattura. Se hai una partita IVA puoi inserirla durante il pagamento.`,
  },
  {
    q: "Posso disdire quando voglio?",
    a: `Sì. Gestisci, cambi o annulli l'abbonamento da Impostazioni, Abbonamento. Con l'annuale c'è lo sconto di lancio: risparmi fino al ${maxYearlyDiscountPercent()}% rispetto a dodici mesi pagati uno per uno.`,
  },
];

export type LandingPlan = {
  id: PlanId;
  name: string;
  line: string;
  monthlyCents: number;
  yearlyCents: number | null;
  yearlyFullCents: number | null;
  limits: string[];
  includes: Array<{ label: string; soon: boolean }>;
};

export function landingPlans(): LandingPlan[] {
  return planIds.map((id) => {
    const plan = plans[id];
    return {
      id,
      name: plan.name.replace(/^Piano /, ""),
      line: plan.pickerLine,
      monthlyCents: plan.priceCents,
      yearlyCents: planYearlyPriceCents(id),
      yearlyFullCents: yearlyUndiscountedCents(plan.priceCents),
      limits: [quoteSendDailyLimitLabel(id), teamSeatLimitLabel(id)],
      includes: plan.includes
        .filter((item) => !item.soon && item.icon !== "send" && !/nel workspace/i.test(item.label))
        .map((item) => ({ label: item.label, soon: false })),
    };
  });
}

export function landingJsonLd() {
  const offers = planIds.map((id) => ({
    "@type": "Offer",
    name: plans[id].name,
    price: (plans[id].priceCents / 100).toFixed(2),
    priceCurrency: "EUR",
    description: `${plans[id].pickerLine} ${PLAN_VAT_NOTE}`,
    url: `${SITE_URL}/#prezzi`,
    availability: "https://schema.org/InStock",
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "CTRL® Quotes",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: SITE_URL,
        image: `${SITE_URL}/og.png`,
        description:
          "Crea preventivi con il tuo brand, mandali con un link e lascia che il cliente li legga, li accetti e li paghi online. 7 giorni gratis, senza carta.",
        offers,
        featureList: [
          "Editor visuale e a moduli con versioni e undo/redo",
          "Link cliente, firma elettronica e pagamenti Stripe",
          "Fisco italiano: P.IVA, SDI, PEC, forfettario, ritenuta, bollo",
          "Parità Web e PDF A4 senza watermark",
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: landingFaqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}

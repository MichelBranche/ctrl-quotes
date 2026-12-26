"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import {
  landingMoodLabels,
  landingMoods,
  landingTemplateBadge,
  landingTemplateMood,
  landingTemplateOrder,
  landingTemplateUseCase,
  type LandingMood,
} from "@/domain/landing";
import { templateInfo, type TemplateKey } from "@/domain/templates";

const DEFAULT_TEMPLATE: TemplateKey = "terra";

export function TemplateGallery() {
  const [mood, setMood] = useState<LandingMood>("tutti");
  const [selected, setSelected] = useState<TemplateKey>(DEFAULT_TEMPLATE);

  const visible = useMemo(
    () => landingTemplateOrder.filter((key) => mood === "tutti" || landingTemplateMood[key] === mood),
    [mood],
  );

  const active = visible.includes(selected) ? selected : (visible[0] ?? DEFAULT_TEMPLATE);
  const info = templateInfo[active];

  function chooseMood(next: LandingMood) {
    setMood(next);
    const nextVisible = landingTemplateOrder.filter((key) => next === "tutti" || landingTemplateMood[key] === next);
    if (!nextVisible.includes(selected) && nextVisible[0]) setSelected(nextVisible[0]);
  }

  return (
    <div className="lp-gallery">
      <div className="lp-gallery-filters" role="group" aria-label="Filtra i template per stile">
        {landingMoods.map((item) => (
          <button key={item} type="button" aria-pressed={mood === item} className={cn(mood === item && "is-on")} onClick={() => chooseMood(item)}>
            {landingMoodLabels[item]}
          </button>
        ))}
      </div>

      <div className="lp-gallery-stage">
        <figure className="lp-gallery-preview">
          <div className="lp-gallery-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={active} className="lp-stage-swap" src={`/landing/tpl-${active}.webp`} alt={`Copertina di esempio del template ${info.name}`} width={640} height={905} />
          </div>
          <figcaption>
            <p className="lp-gallery-kicker">{landingTemplateBadge(active)}</p>
            <h3>{info.name}</h3>
            <p>{landingTemplateUseCase(active)}</p>
            <span className="lp-gallery-swatches" aria-label={`Palette di ${info.name}`}>
              {info.swatches.map((color) => (
                <i key={color} style={{ background: color }} />
              ))}
            </span>
          </figcaption>
        </figure>

        <div className="lp-gallery-deck" role="listbox" aria-label="Template disponibili">
          {visible.map((key) => {
            const item = templateInfo[key];
            const isOn = key === active;
            return (
              <button
                key={key}
                type="button"
                role="option"
                aria-selected={isOn}
                className={cn("lp-gallery-card", isOn && "is-on")}
                onMouseEnter={() => setSelected(key)}
                onFocus={() => setSelected(key)}
                onClick={() => setSelected(key)}
              >
                <span className="lp-gallery-card-cover">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/landing/tpl-${key}.webp`} alt="" width={320} height={452} loading="lazy" />
                </span>
                <span className="lp-gallery-card-meta">
                  <b>{item.name}</b>
                  <span className="lp-gallery-swatches" aria-hidden="true">
                    {item.swatches.map((color) => (
                      <i key={color} style={{ background: color }} />
                    ))}
                  </span>
                  <small>{landingTemplateBadge(key)}</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import type { ReactElement } from "react";
import { fonts, type Kit, type Style } from "../kit";
import { euro, fitTitle, type DocModel, type MoneyGroup, type Section, mayBreak } from "../model";
import { chartType, ChartBody, type ChartTheme } from "./charts";
import { AcceptanceValue, anchor, Brand, conditionAnchor, Icon, LineTable, optionsColumns, pad, Paras, RowColumns, servicesColumns, Watermark } from "./shared";

/** Botanical Editorial: ivory paper, high-contrast serif, maple cover, misty mountains, darkened sage signature. */

const c = {
  paper: "#F4EFE6",
  ink: "#29231E",
  secondary: "#655E53",
  sage: "#5C6148",
  sageSoft: "#92967C",
  rule: "#A9A297",
  white: "#FFFFFF",
};
const P = 34;
const serif = fonts.playfair;
const bodyFont = fonts.baskerville;

const t = {
  body: { fontFamily: bodyFont, fontSize: 10, lineHeight: 1.45, color: c.ink } as Style,
  small: { fontFamily: bodyFont, fontSize: 9, lineHeight: 1.4, color: c.ink } as Style,
};

function SectionHead({ k, m, s, first }: { k: Kit; m: DocModel; s: Section; first: boolean }) {
  return (
    <k.V style={{ flexDirection: "row", alignItems: "baseline", marginBottom: 12, paddingBottom: 7, borderBottomWidth: 0.5, borderBottomColor: c.rule }}>
      {s.no ? <k.T style={{ fontFamily: bodyFont, fontSize: 9, color: c.ink, width: 28 }}>{pad(s.no)}</k.T> : null}
      <k.T edit={"heading" in s ? anchor(s.id, "heading") : undefined} style={{ fontFamily: bodyFont, fontSize: 9.2, letterSpacing: 1.2, textTransform: "uppercase", color: c.ink, flexGrow: 1 }}>
        {"heading" in s ? s.heading : ""}
      </k.T>
      {first ? <k.T style={{ fontFamily: serif, fontStyle: "italic", fontSize: 11, color: c.ink }}>{m.issuer.display}</k.T> : null}
    </k.V>
  );
}

function Cover({ k, m }: { k: Kit; m: DocModel }) {
  const cover = m.cover;
  if (!cover) return null;
  const size = fitTitle(cover.title, 44, 28);
  const meta = [
    { label: "Data", value: cover.date },
    ...(cover.validity ? [{ label: "Validità", value: cover.validity }] : []),
    ...(cover.project ? [{ label: "Progetto", value: cover.project, edit: anchor(cover.id, "project") }] : []),
  ];
  return (
    <k.Page cover label="Copertina" style={{ backgroundColor: c.paper, color: c.ink, fontFamily: bodyFont }}>
      <Watermark k={k} m={m} style={{ color: c.secondary }} />
      <k.V blockId={cover.id ?? undefined} style={{ flexGrow: 1 }}>
        <k.V style={{ height: 68, paddingHorizontal: P, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Brand k={k} m={m} dark={false} height={22} nameStyle={{ fontFamily: serif, fontSize: 16, color: c.ink }} />
          <k.T style={{ fontFamily: bodyFont, fontSize: 9.4, textAlign: "right" }}>{`Proposta commerciale\nN. ${cover.number}`}</k.T>
        </k.V>
        <k.V style={{ flexGrow: 1 }}>
          {cover.coverPhoto ? (
            <k.V style={{ position: "absolute", top: 0, left: 0, width: 595.28, height: 700 }}>
              <k.Img a="fade" src={cover.coverPhoto} style={{ width: 595.28, height: 700, objectFit: "cover" }} />
            </k.V>
          ) : null}
          <k.V style={{ position: "absolute", left: P, right: P, bottom: 28 }}>
            <k.T a="rise" edit={anchor(cover.id, "title")} style={{ fontFamily: serif, fontSize: size, lineHeight: 0.95, color: c.ink, maxWidth: "86%" }}>
              {cover.title}
            </k.T>
            <k.V style={{ width: 28, height: 0.8, backgroundColor: c.ink, marginTop: 12, marginBottom: 10 }} />
            {cover.subtitle ? (
              <k.T edit={anchor(cover.id, "subtitle", "multiline")} style={{ fontFamily: serif, fontStyle: "italic", fontSize: 16, color: c.ink }}>
                {cover.subtitle}
              </k.T>
            ) : null}
            {m.issuer.tagline ? <k.T edit={anchor(cover.id, "tagline")} style={{ fontFamily: bodyFont, fontSize: 10, color: c.ink, marginTop: 6 }}>{m.issuer.tagline}</k.T> : null}
          </k.V>
        </k.V>
        <k.V style={{ height: 72, paddingHorizontal: P, flexDirection: "row", alignItems: "center" }} stack>
          {meta.map((item, index) => (
            <k.V key={item.label} style={{ flex: 1, paddingLeft: index ? 12 : 0, borderLeftWidth: index ? 0.5 : 0, borderLeftColor: c.rule }}>
              <k.T style={{ fontSize: 8.4, letterSpacing: 0.8, textTransform: "uppercase", color: c.secondary }}>{item.label}</k.T>
              <k.T edit={"edit" in item ? item.edit : undefined} style={{ fontSize: 10, marginTop: 3 }}>{item.value}</k.T>
            </k.V>
          ))}
        </k.V>
      </k.V>
    </k.Page>
  );
}

function Money({ k, g }: { k: Kit; g: MoneyGroup }) {
  return (
    <k.V wrap={false} stack style={{ flexDirection: "row", marginBottom: 10 }}>
      <k.V style={{ width: "48%" }}>
        <k.T style={{ fontFamily: bodyFont, fontSize: 10 }}>{g.title}</k.T>
        <k.Amount a="fade" cents={g.totalCents} text={g.total} format={euro} style={{ fontFamily: serif, fontSize: 26, color: c.ink, marginTop: 4 }} />
      </k.V>
      <k.V style={{ flexGrow: 1, flexBasis: 0 }}>
        {g.rows.map((row) => (
          <k.V key={row.label} style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
            <k.T style={t.small}>{row.label}</k.T>
            <k.T style={t.small}>{row.value}</k.T>
          </k.V>
        ))}
        <k.V style={{ flexDirection: "row", justifyContent: "space-between", borderTopWidth: 0.5, borderTopColor: c.rule, paddingTop: 6 }}>
          <k.T style={{ fontFamily: bodyFont, fontSize: 10, fontWeight: 700 }}>Totale</k.T>
          <k.T style={{ fontFamily: bodyFont, fontSize: 10, fontWeight: 700 }}>{g.total}</k.T>
        </k.V>
      </k.V>
    </k.V>
  );
}

const termIcons: Record<string, string> = { payment: "payment", validity: "calendar", notes: "leaf", general: "document" };

function Block({ k, m, s, first, col }: { k: Kit; m: DocModel; s: Section; first: boolean; col?: number }): ReactElement | null {
  const inCol = col !== undefined;
  const wrap = (children: ReactElement, gap = 16, keep = false) => (
    <k.V blockId={s.id} a="rise" keep={(!inCol && keep && !mayBreak(m.print, s.id)) || undefined} breakBefore={(!inCol && m.print.fresh.has(s.id)) || undefined} style={{ marginTop: first || inCol ? 0 : gap }}>
      {children}
    </k.V>
  );
  switch (s.kind) {
    case "row":
      return wrap(<RowColumns k={k} s={s} gap={16} render={(section, width) => <Block k={k} m={m} s={section} first col={width} />} />, 16, true);
    case "intro":
      return wrap(
        <k.V>
          <SectionHead k={k} m={m} s={s} first={first} />
          <k.V stack style={{ flexDirection: "row" }}>
            <k.T edit={anchor(s.id, "heading")} style={{ width: "52%", fontFamily: serif, fontSize: 26, lineHeight: 1.05, color: c.ink, paddingRight: 14 }}>
              {s.lead || s.heading}
            </k.T>
            <k.V style={{ flexGrow: 1, flexBasis: 0, borderLeftWidth: 0.5, borderLeftColor: c.rule, paddingLeft: 14 }}>
              <Paras k={k} edit={anchor(s.id, "body", "multiline")} text={s.body || "Descrivi qui il progetto e gli obiettivi del cliente."} style={t.body} />
              {s.points.map((point, index) => (
                <k.T key={index} edit={anchor(s.id, `points.${s.pointIndexes[index] ?? index}`)} style={{ ...t.body, marginTop: 3 }}>{`• ${point}`}</k.T>
              ))}
              {s.quote ? <k.T edit={anchor(s.id, "quote", "multiline")} style={{ ...t.body, marginTop: 8 }}>{`“${s.quote}”`}</k.T> : null}
            </k.V>
          </k.V>
          {m.cover?.interiorPhoto ? <k.Img a="fade" src={m.cover.interiorPhoto} alt="" style={{ width: "100%", height: 112, objectFit: "cover", marginTop: 14 }} /> : null}
        </k.V>,
      );
    case "text":
      return wrap(
        <k.V>
          {s.heading ? <SectionHead k={k} m={m} s={s} first={false} /> : null}
          <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={t.body} />
        </k.V>,
      );
    case "image":
      return s.src ? (
        <k.V blockId={s.id} style={{ marginTop: inCol ? 0 : 12 }} wrap={false}>
          <k.Img src={s.src} alt={s.alt} style={{ width: "100%", height: 150, objectFit: "cover" }} />
        </k.V>
      ) : null;
    case "highlights":
      return wrap(
        <k.V>
          <SectionHead k={k} m={m} s={s} first={false} />
          {s.items.map((item) => (
            <k.T key={item.id} style={{ ...t.body, marginBottom: 4 }}>{`${item.title}: ${item.body}`}</k.T>
          ))}
        </k.V>,
      );
    case "services":
    case "options": {
      const options = s.kind === "options";
      return wrap(
        <k.V>
          <SectionHead k={k} m={m} s={s} first={false} />
          {options && s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, marginBottom: 8 }} /> : null}
          <LineTable
            k={k}
            blockId={s.id}
            rows={s.rows}
            columns={options ? optionsColumns(m, [30, 48, 22]) : servicesColumns(m, [24, 34, 8, 13, 8, 13])}
            head={{ paddingBottom: 6, borderBottomWidth: 0.5, borderBottomColor: c.rule }}
            headText={{ fontFamily: bodyFont, fontSize: 8.6, color: c.ink }}
            rowStyle={{ paddingVertical: 7, borderBottomWidth: 0.35, borderBottomColor: c.rule }}
            nameCell={{ fontFamily: bodyFont, fontSize: 9.2, fontWeight: 700, color: c.ink }}
            cell={{ fontFamily: bodyFont, fontSize: 8.8, color: c.secondary }}
            empty={t.small}
          />
        </k.V>,
      );
    }
    case "summary":
      return wrap(
        <k.V>
          <SectionHead k={k} m={m} s={s} first={first} />
          {s.groups.map((group) => (
            <Money key={group.key} k={k} g={group} />
          ))}
          {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, marginTop: 6 }} /> : null}
        </k.V>,
      );
    case "timeline":
      return wrap(
        <k.V wrap={false}>
          <SectionHead k={k} m={m} s={s} first={false} />
          <k.V style={{ height: 16 }}>
            <k.V style={{ position: "absolute", top: 7, left: `${50 / s.steps.length}%`, right: `${50 / s.steps.length}%`, borderTopWidth: 0.7, borderTopColor: c.rule }} />
            <k.V style={{ flexDirection: "row" }}>
              {s.steps.map((step, index) => (
                <k.V key={step.id} style={{ flex: 1, alignItems: "center" }}>
                  <k.V style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: index === 0 ? c.sage : c.paper, borderWidth: 0.8, borderColor: c.sage }} />
                </k.V>
              ))}
            </k.V>
          </k.V>
          <k.V style={{ flexDirection: "row", marginTop: 8 }} stack>
            {s.steps.map((step) => (
              <k.V key={step.id} style={{ flex: 1 }}>
                <k.T edit={anchor(s.id, `steps.${step.id}.label`)} style={{ fontFamily: bodyFont, fontSize: 8.8, fontWeight: 700 }}>{step.label}</k.T>
                <k.T edit={anchor(s.id, `steps.${step.id}.title`)} style={t.small}>{step.title}</k.T>
              </k.V>
            ))}
          </k.V>
        </k.V>,
      );
    case "terms":
      return wrap(
        <k.V>
          <SectionHead k={k} m={m} s={s} first={false} />
          <k.V style={{ flexDirection: inCol ? "column" : "row" }} stack>
            {s.columns.map((column, index) => (
              <k.V key={column.key} style={inCol ? { marginTop: index ? 8 : 0 } : { flex: 1, paddingLeft: index ? 12 : 0, borderLeftWidth: index ? 0.5 : 0, borderLeftColor: c.rule, marginLeft: index ? 8 : 0 }}>
                <Icon k={k} name={termIcons[column.key] ?? "document"} size={15} color={c.sage} />
                <k.T style={{ fontFamily: bodyFont, fontSize: 9.4, fontWeight: 700, marginTop: 5 }}>{column.title}</k.T>
                <k.T edit={conditionAnchor(s.id, column)} style={{ ...t.small, marginTop: 4 }}>{column.body}</k.T>
              </k.V>
            ))}
          </k.V>
        </k.V>,
        14,
        true,
      );
    case "contacts":
      return wrap(
        <k.V hover="box" blockId={m.acceptance?.invite ? "firma-invito" : undefined} style={{ backgroundColor: c.sage, paddingVertical: 16, paddingHorizontal: 18 }}>
          <k.T edit={anchor(s.id, "heading")} style={{ fontFamily: bodyFont, fontSize: 9.2, letterSpacing: 1, textTransform: "uppercase", color: c.white }}>{s.heading}</k.T>
          {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, color: c.white, marginTop: 8 }} /> : null}
          <k.V style={{ flexDirection: "row", marginTop: 18 }}>
            {(["Data", "Firma"] as const).map((label, index) => (
              <k.V key={label} style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", marginLeft: index ? 24 : 0 }}>
                <k.T style={{ fontFamily: bodyFont, fontSize: 9.2, color: c.white, marginRight: 8 }}>{label}</k.T>
                <AcceptanceValue k={k} m={m} field={label === "Data" ? "date" : "firma"} color={c.white} lineStyle={{ flexGrow: 1, borderBottomWidth: 0.7, borderBottomColor: c.white }} />
              </k.V>
            ))}
          </k.V>
        </k.V>,
        14,
        true,
      );
    case "chart":
      return wrap(
        <k.V>
          <SectionHead k={k} m={m} s={s} first={false} />
          <ChartBody k={k} m={m} s={s} theme={botanicalChart()} width={col} />
        </k.V>,
        16,
        true,
      );
    default:
      return null;
  }
}

function botanicalChart(): ChartTheme {
  return {
    page: c.paper,
    ink: c.ink,
    soft: c.secondary,
    muted: c.secondary,
    rule: c.rule,
    track: "#E7E0D4",
    palette: [c.sage, c.ink, c.sageSoft, c.secondary, c.rule],
    ...chartType(bodyFont, c.ink, c.secondary, serif),
    radius: 0,
  };
}

export function renderBotanical(k: Kit, m: DocModel): ReactElement[] {
  const pages: ReactElement[] = [];
  if (m.cover) pages.push(<Cover key="cover" k={k} m={m} />);
  m.pages.forEach((sections, index) => {
    pages.push(
      <k.Page key={`p${index}`} label={`Pagina ${index + 2}`} style={{ backgroundColor: c.paper, color: c.ink, fontFamily: bodyFont, paddingHorizontal: P, paddingTop: 26, paddingBottom: 26 }}>
        <Watermark k={k} m={m} style={{ color: c.secondary }} />
        {sections.map((section, position) => (
          <Block key={section.id} k={k} m={m} s={section} first={position === 0} />
        ))}
      </k.Page>,
    );
  });
  return pages;
}

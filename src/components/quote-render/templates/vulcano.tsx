import type { ReactElement } from "react";
import { fonts, type Kit, type Style } from "../kit";
import { euro, fitTitle, type DocModel, type MoneyGroup, type Section, mayBreak } from "../model";
import { chartPalette, chartType, ChartBody, type ChartTheme } from "./charts";
import { AcceptanceValue, anchor, Brand, conditionAnchor, Icon, LineTable, optionsColumns, pad, Paras, RowColumns, servicesColumns, Watermark } from "./shared";

/** Vulcano: obsidian cover with sculptural concrete and warm orange light, clean light interiors. */

const c = {
  ink: "#141414",
  black: "#0E0E0E",
  paper: "#F7F5F2",
  white: "#FFFFFF",
  accent: "#FF5A1F",
  muted: "#777777",
  rule: "#B9B8B6",
  table: "#D6D4D1",
};
const P = 32;
const sans = fonts.manrope;

const t = {
  body: { fontSize: 10.2, lineHeight: 1.42, color: c.ink } as Style,
  small: { fontSize: 9, lineHeight: 1.38, color: c.ink } as Style,
};

function SectionHead({ k, m, s }: { k: Kit; m: DocModel; s: Section }) {
  return (
    <k.V style={{ flexDirection: "row", alignItems: "baseline", marginBottom: 12, paddingBottom: 7, borderBottomWidth: 0.45, borderBottomColor: c.rule }}>
      {s.no ? <k.T style={{ fontSize: 9.2, fontWeight: 700, color: m.accentText(c.paper), width: 28 }}>{pad(s.no)}</k.T> : null}
      <k.T edit={"heading" in s ? anchor(s.id, "heading") : undefined} style={{ fontSize: 9.4, fontWeight: 700, color: c.ink, flexGrow: 1 }}>
        {"heading" in s ? s.heading : ""}
      </k.T>
      <k.T style={{ fontSize: 9, color: c.muted }}>{m.issuer.display}</k.T>
    </k.V>
  );
}

function Cover({ k, m }: { k: Kit; m: DocModel }) {
  const cover = m.cover;
  if (!cover) return null;
  const size = fitTitle(cover.title, 42, 28);
  const meta = [
    { label: "Data", value: cover.date },
    ...(cover.validity ? [{ label: "Validità", value: cover.validity }] : []),
    ...(cover.project ? [{ label: "Progetto", value: cover.project, edit: anchor(cover.id, "project") }] : []),
  ];
  return (
    <k.Page cover label="Copertina" style={{ backgroundColor: c.black, color: c.white, fontFamily: sans }}>
      {cover.coverPhoto ? (
        <k.V style={{ position: "absolute", top: 0, left: 0, width: 595.28, height: 841.89 }}>
          <k.Img a="fade" src={cover.coverPhoto} style={{ width: 595.28, height: 841.89, objectFit: "cover" }} />
        </k.V>
      ) : null}
      <k.Svg width={595.28} height={280} viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", top: 0, left: 0 }}>
        <k.Defs>
          <k.LinearGradient id="vu-shade" x1="0" y1="0" x2="0" y2="1">
            <k.Stop offset="0" stopColor="#0E0E0E" stopOpacity={0.72} />
            <k.Stop offset="1" stopColor="#0E0E0E" stopOpacity={0} />
          </k.LinearGradient>
        </k.Defs>
        <k.Rect x={0} y={0} width={100} height={100} fill="url(#vu-shade)" />
      </k.Svg>
      <Watermark k={k} m={m} style={{ color: "#D0D0D0" }} />
      <k.V blockId={cover.id ?? undefined} style={{ flexGrow: 1, paddingHorizontal: P, paddingTop: 30 }}>
        <k.V a="fade" style={{ flexDirection: "row", justifyContent: "space-between", paddingBottom: 12, borderBottomWidth: 0.5, borderBottomColor: "#CFCFCF" }}>
          <Brand k={k} m={m} dark height={18} nameStyle={{ fontSize: 13, fontWeight: 700, color: c.white }} />
          <k.T style={{ fontSize: 9, color: c.white, textAlign: "right" }}>{`Proposta commerciale\nN. ${cover.number}`}</k.T>
        </k.V>
        <k.V style={{ marginTop: 64 }}>
          <k.T a="rise" edit={anchor(cover.id, "title")} style={{ fontSize: size, fontWeight: 800, lineHeight: 0.98, letterSpacing: -1, color: c.white, maxWidth: "88%" }}>
            {cover.title}
            <k.T style={{ color: m.accent }}> /</k.T>
          </k.T>
        </k.V>
        {cover.subtitle ? (
          <k.T edit={anchor(cover.id, "subtitle", "multiline")} style={{ fontSize: 13, lineHeight: 1.4, color: c.white, marginTop: 14, maxWidth: 300 }}>
            {cover.subtitle}
          </k.T>
        ) : null}
        {m.issuer.tagline ? <k.T edit={anchor(cover.id, "tagline")} style={{ fontSize: 11, color: c.white, marginTop: 8, maxWidth: 300 }}>{m.issuer.tagline}</k.T> : null}
      </k.V>
      <k.V style={{ height: 78, paddingHorizontal: P, justifyContent: "center" }}>
        <k.V style={{ borderTopWidth: 0.5, borderTopColor: "#CFCFCF", paddingTop: 12, flexDirection: "row" }} stack>
          {meta.map((item, index) => (
            <k.V key={item.label} style={{ flex: 1, paddingLeft: index ? 12 : 0, borderLeftWidth: index ? 0.5 : 0, borderLeftColor: "#CFCFCF" }}>
              <k.T style={{ fontSize: 8, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", color: c.white }}>{item.label}</k.T>
              <k.T edit={"edit" in item ? item.edit : undefined} style={{ fontSize: 10, color: c.white, marginTop: 3 }}>{item.value}</k.T>
            </k.V>
          ))}
        </k.V>
      </k.V>
    </k.Page>
  );
}

function Money({ k, g }: { k: Kit; g: MoneyGroup }) {
  return (
    <k.V wrap={false} stack style={{ flexDirection: "row", marginBottom: 12 }}>
      <k.V style={{ width: "48%" }}>
        <k.Amount a="fade" cents={g.totalCents} text={g.total} format={euro} style={{ fontSize: 28, fontWeight: 800, color: c.ink }} />
        <k.T style={{ ...t.small, color: c.muted, marginTop: 3 }}>{g.title}</k.T>
      </k.V>
      <k.V style={{ flexGrow: 1, flexBasis: 0, borderLeftWidth: 0.5, borderLeftColor: c.rule, paddingLeft: 14 }}>
        {g.rows.map((row) => (
          <k.V key={row.label} style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
            <k.T style={t.small}>{row.label}</k.T>
            <k.T style={t.small}>{row.value}</k.T>
          </k.V>
        ))}
        <k.V style={{ flexDirection: "row", justifyContent: "space-between", borderTopWidth: 0.5, borderTopColor: c.ink, paddingTop: 6 }}>
          <k.T style={{ fontSize: 10.5, fontWeight: 700 }}>Totale</k.T>
          <k.T style={{ fontSize: 10.5, fontWeight: 700 }}>{g.total}</k.T>
        </k.V>
      </k.V>
    </k.V>
  );
}

const termIcons: Record<string, string> = { payment: "payment", validity: "calendar", notes: "document", general: "document" };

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
          <SectionHead k={k} m={m} s={s} />
          <k.V stack style={{ flexDirection: "row" }}>
            <k.T edit={anchor(s.id, "heading")} style={{ width: "54%", fontSize: 24, fontWeight: 800, lineHeight: 1.05, color: c.ink, paddingRight: 14 }}>
              {s.lead || s.heading}
            </k.T>
            <k.V style={{ flexGrow: 1, flexBasis: 0, borderLeftWidth: 0.5, borderLeftColor: c.rule, paddingLeft: 12 }}>
              <Paras k={k} edit={anchor(s.id, "body", "multiline")} text={s.body || "Descrivi qui il progetto e gli obiettivi del cliente."} style={t.body} />
              {s.points.map((point, index) => (
                <k.T key={index} edit={anchor(s.id, `points.${s.pointIndexes[index] ?? index}`)} style={{ ...t.body, marginTop: 3 }}>{`• ${point}`}</k.T>
              ))}
              {s.quote ? <k.T edit={anchor(s.id, "quote", "multiline")} style={{ ...t.body, marginTop: 8 }}>{`“${s.quote}”`}</k.T> : null}
            </k.V>
          </k.V>
          {m.cover?.interiorPhoto ? <k.Img a="fade" src={m.cover.interiorPhoto} alt="" style={{ width: "100%", height: 118, objectFit: "cover", borderRadius: 8, marginTop: 14 }} /> : null}
        </k.V>,
      );
    case "text":
      return wrap(
        <k.V>
          {s.heading ? <SectionHead k={k} m={m} s={s} /> : null}
          <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={t.body} />
        </k.V>,
      );
    case "image":
      return s.src ? (
        <k.V blockId={s.id} style={{ marginTop: inCol ? 0 : 12 }} wrap={false}>
          <k.Img src={s.src} alt={s.alt} style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 8 }} />
        </k.V>
      ) : null;
    case "highlights":
      return wrap(
        <k.V>
          <SectionHead k={k} m={m} s={s} />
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
          <SectionHead k={k} m={m} s={s} />
          {options ? <k.T style={{ ...t.small, color: c.muted, marginBottom: 6 }}>(non incluse nel totale)</k.T> : null}
          {options && s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, marginBottom: 6 }} /> : null}
          <LineTable
            k={k}
            blockId={s.id}
            rows={s.rows}
            columns={options ? optionsColumns(m, [28, 50, 22]) : servicesColumns(m, [22, 36, 8, 13, 8, 13])}
            head={{ paddingBottom: 6, borderBottomWidth: 0.45, borderBottomColor: c.rule }}
            headText={{ fontSize: 8.6, fontWeight: 700, color: c.ink }}
            rowStyle={{ paddingVertical: 7, borderBottomWidth: 0.3, borderBottomColor: c.table }}
            nameCell={{ fontSize: 9.2, fontWeight: 700, color: c.ink }}
            cell={{ fontSize: 8.8, color: c.ink }}
            empty={t.small}
          />
        </k.V>,
      );
    }
    case "summary":
      return wrap(
        <k.V>
          <SectionHead k={k} m={m} s={s} />
          <k.V style={{ position: "absolute", top: -26, right: -P, width: 120, height: 70 }}>
            <k.Svg width={120} height={70} viewBox="0 0 120 70">
              <k.Defs>
                <k.RadialGradient id="vu-corner" cx="1" cy="0" r="1">
                  <k.Stop offset="0" stopColor={m.accent} stopOpacity={0.95} />
                  <k.Stop offset="1" stopColor={m.accent} stopOpacity={0} />
                </k.RadialGradient>
              </k.Defs>
              <k.Circle cx={120} cy={0} r={70} fill="url(#vu-corner)" />
            </k.Svg>
          </k.V>
          {s.groups.map((group) => (
            <Money key={group.key} k={k} g={group} />
          ))}
          {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, marginTop: 6 }} /> : null}
        </k.V>,
      );
    case "timeline":
      return wrap(
        <k.V wrap={false}>
          <SectionHead k={k} m={m} s={s} />
          <k.V style={{ height: 16 }}>
            <k.V style={{ position: "absolute", top: 7, left: `${50 / s.steps.length}%`, right: `${50 / s.steps.length}%`, borderTopWidth: 0.7, borderTopColor: c.rule }} />
            <k.V style={{ flexDirection: "row" }}>
              {s.steps.map((step, index) => (
                <k.V key={step.id} style={{ flex: 1, alignItems: "center" }}>
                  <k.V style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: index === s.steps.length - 1 ? m.accent : c.paper, borderWidth: 1, borderColor: index === s.steps.length - 1 ? m.accent : c.ink }} />
                </k.V>
              ))}
            </k.V>
          </k.V>
          <k.V style={{ flexDirection: "row", marginTop: 8 }} stack>
            {s.steps.map((step) => (
              <k.V key={step.id} style={{ flex: 1 }}>
                <k.T edit={anchor(s.id, `steps.${step.id}.label`)} style={{ fontSize: 8.8, fontWeight: 700 }}>{step.label}</k.T>
                <k.T edit={anchor(s.id, `steps.${step.id}.title`)} style={t.small}>{step.title}</k.T>
              </k.V>
            ))}
          </k.V>
        </k.V>,
      );
    case "terms":
      return wrap(
        <k.V>
          <SectionHead k={k} m={m} s={s} />
          <k.V style={{ flexDirection: inCol ? "column" : "row" }} stack>
            {s.columns.map((column, index) => (
              <k.V key={column.key} style={inCol ? { marginTop: index ? 8 : 0 } : { flex: 1, paddingLeft: index ? 10 : 0, borderLeftWidth: index ? 0.45 : 0, borderLeftColor: c.rule, marginLeft: index ? 8 : 0 }}>
                <Icon k={k} name={termIcons[column.key] ?? "document"} size={15} color={c.ink} />
                <k.T style={{ fontSize: 9.4, fontWeight: 700, marginTop: 5 }}>{column.title}</k.T>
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
        <k.V hover="box" blockId={m.acceptance?.invite ? "firma-invito" : undefined} style={{ backgroundColor: c.ink, borderRadius: 10, paddingVertical: 16, paddingHorizontal: 16 }}>
          <k.V style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <k.T edit={anchor(s.id, "heading")} style={{ fontSize: 9.2, fontWeight: 700, color: c.white }}>{s.heading}</k.T>
            <k.T style={{ fontSize: 16, color: m.accent }}>↗</k.T>
          </k.V>
          {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, color: c.white, marginTop: 8 }} /> : null}
          <k.V style={{ flexDirection: "row", marginTop: 18 }}>
            {(["Data", "Firma"] as const).map((label, index) => (
              <k.V key={label} style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", marginLeft: index ? 22 : 0 }}>
                <k.T style={{ fontSize: 9.2, color: c.white, marginRight: 8 }}>{label}</k.T>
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
          <SectionHead k={k} m={m} s={s} />
          <ChartBody k={k} m={m} s={s} theme={vulcanoChart(m)} width={col} />
        </k.V>,
        16,
        true,
      );
    default:
      return null;
  }
}

function vulcanoChart(m: DocModel): ChartTheme {
  return {
    page: c.paper,
    ink: c.ink,
    soft: c.ink,
    muted: c.muted,
    rule: c.rule,
    track: "#EBE8E3",
    palette: chartPalette(m.accent, c.ink, c.paper),
    ...chartType(sans, c.ink, c.muted),
    radius: 3,
  };
}

export function renderVulcano(k: Kit, m: DocModel): ReactElement[] {
  const pages: ReactElement[] = [];
  if (m.cover) pages.push(<Cover key="cover" k={k} m={m} />);
  m.pages.forEach((sections, index) => {
    pages.push(
      <k.Page key={`p${index}`} label={`Pagina ${index + 2}`} style={{ backgroundColor: c.paper, color: c.ink, fontFamily: sans, paddingHorizontal: P, paddingTop: 26, paddingBottom: 26 }}>
        <Watermark k={k} m={m} style={{ color: c.muted }} />
        {sections.map((section, position) => (
          <Block key={section.id} k={k} m={m} s={section} first={position === 0} />
        ))}
      </k.Page>,
    );
  });
  return pages;
}

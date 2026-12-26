import type { ReactElement } from "react";
import { fonts, type Kit, type Style } from "../kit";
import { euro, fitTitle, type DocModel, type MoneyGroup, type Section, mayBreak } from "../model";
import { chartType, ChartBody, slicePath, type ChartTheme } from "./charts";
import { AcceptanceValue, anchor, conditionAnchor, Icon, LineTable, optionsColumns, pad, Paras, RowColumns, servicesColumns, Watermark } from "./shared";

/** Terra Forma: warm organic paper, terracotta/plum/olive shapes, editorial serif, dynamic donut. */

const c = {
  paper: "#F8F4EC",
  ink: "#4B2637",
  terracotta: "#A84822",
  terracottaSoft: "#C65A2E",
  olive: "#8A8864",
  sand: "#E9DCC8",
  blush: "#D9A99A",
  body: "#241E1D",
  rule: "#BEB1A7",
  white: "#FFFFFF",
};
const P = 36;
const serif = fonts.playfair;
const sans = fonts.sans;

const t = {
  body: { fontFamily: sans, fontSize: 10.2, lineHeight: 1.42, color: c.body } as Style,
  small: { fontFamily: sans, fontSize: 9, lineHeight: 1.38, color: c.body } as Style,
};

function SectionHead({ k, s }: { k: Kit; s: Section }) {
  return (
    <k.V style={{ flexDirection: "row", alignItems: "baseline", marginBottom: 12, paddingBottom: 7, borderBottomWidth: 0.45, borderBottomColor: c.rule }}>
      {s.no ? <k.T style={{ fontFamily: sans, fontSize: 8.6, fontWeight: 700, letterSpacing: 1.3, color: c.ink, width: 28 }}>{pad(s.no)}</k.T> : null}
      <k.T edit={"heading" in s ? anchor(s.id, "heading") : undefined} style={{ fontFamily: sans, fontSize: 8.8, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", color: c.ink }}>
        {"heading" in s ? s.heading : ""}
      </k.T>
    </k.V>
  );
}

function Header({ k, m }: { k: Kit; m: DocModel }) {
  return (
    <k.V fixed style={{ marginBottom: 16 }}>
      <k.V style={{ flexDirection: "row", justifyContent: "space-between", paddingBottom: 8, borderBottomWidth: 0.45, borderBottomColor: c.rule }}>
        <k.T style={{ fontFamily: sans, fontSize: 9, color: c.ink }}>{m.issuer.display}</k.T>
        <k.PageNo style={{ fontFamily: sans, fontSize: 9, color: c.ink, marginRight: 78 }} format={(page, total) => `${pad(page)} / ${pad(total)}`} />
      </k.V>
    </k.V>
  );
}

function Cover({ k, m }: { k: Kit; m: DocModel }) {
  const cover = m.cover;
  if (!cover) return null;
  const size = fitTitle(cover.title, 46, 30);
  const meta = [
    { label: "Data", value: cover.date },
    ...(cover.validity ? [{ label: "Validità", value: cover.validity }] : []),
    ...(cover.project ? [{ label: "Progetto", value: cover.project, edit: anchor(cover.id, "project") }] : []),
  ];
  return (
    <k.Page cover label="Copertina" style={{ backgroundColor: c.paper, color: c.ink, fontFamily: sans }}>
      {cover.coverPhoto ? (
        <k.V style={{ position: "absolute", top: 0, left: 0, width: 595.28, height: 841.89 }}>
          <k.Img a="fade" src={cover.coverPhoto} style={{ width: 595.28, height: 841.89, objectFit: "cover" }} />
        </k.V>
      ) : null}
      <Watermark k={k} m={m} style={{ color: c.white }} />
      <k.V blockId={cover.id ?? undefined} style={{ flexGrow: 1, paddingHorizontal: P, paddingTop: 36 }}>
        <k.V a="fade" style={{ alignSelf: "flex-start", backgroundColor: c.terracotta, paddingVertical: 6, paddingHorizontal: 10 }}>
          <k.T style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1.8, textTransform: "uppercase", color: c.white }}>Proposta commerciale</k.T>
          <k.V style={{ width: 28, height: 1, backgroundColor: c.white, marginTop: 6 }} />
        </k.V>
        <k.T a="rise" edit={anchor(cover.id, "title")} style={{ fontFamily: serif, fontSize: size, lineHeight: 0.96, color: c.ink, marginTop: 78, maxWidth: "78%" }}>
          {cover.title}
        </k.T>
        {cover.subtitle ? (
          <k.T a="fade" i={2} edit={anchor(cover.id, "subtitle", "multiline")} style={{ fontFamily: sans, fontSize: 13, lineHeight: 1.4, color: c.ink, marginTop: 16, maxWidth: 280 }}>
            {cover.subtitle}
          </k.T>
        ) : null}
        {m.issuer.tagline ? <k.T edit={anchor(cover.id, "tagline")} style={{ fontFamily: sans, fontSize: 11, color: c.ink, marginTop: 8 }}>{m.issuer.tagline}</k.T> : null}
      </k.V>
      <k.V style={{ height: 86, paddingHorizontal: P, justifyContent: "center" }}>
        <k.V style={{ flexDirection: "row" }} stack>
          {meta.map((item, index) => (
            <k.V key={item.label} style={{ flex: 1, paddingLeft: index ? 14 : 0, borderLeftWidth: index ? 0.6 : 0, borderLeftColor: "rgba(255,255,255,0.45)" }}>
              <k.T style={{ fontSize: 8, fontWeight: 700, letterSpacing: 1.1, textTransform: "uppercase", color: c.white }}>{item.label}</k.T>
              <k.T edit={"edit" in item ? item.edit : undefined} style={{ fontSize: 10, color: c.white, marginTop: 4 }}>
                {item.value}
              </k.T>
            </k.V>
          ))}
        </k.V>
      </k.V>
    </k.Page>
  );
}

function Donut({ k, m }: { k: Kit; m: DocModel }) {
  const rows = m.breakdown;
  if (!rows.length) return null;
  const size = 118;
  const center = size / 2;
  const palette = [c.terracottaSoft, c.olive, c.ink, c.blush, c.sand, c.rule];
  const start = -Math.PI / 2;
  const lead = rows[0];
  return (
    <k.V wrap={false} stack style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
      <k.V style={{ width: size, height: size, marginRight: 18 }}>
        <k.Svg a="donut" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {rows.map((row, index) => {
            const from = start + rows.slice(0, index).reduce((sum, item) => sum + item.share, 0) * Math.PI * 2;
            const to = rows.length === 1 ? from + Math.PI * 2 : from + row.share * Math.PI * 2;
            return <k.Path key={row.id} d={slicePath(center, center, center - 1, (center - 1) * 0.62, from, to)} fill={palette[index % palette.length]} stroke={c.paper} strokeWidth={1.2} />;
          })}
        </k.Svg>
        <k.V style={{ position: "absolute", top: 0, left: 0, width: size, height: size, alignItems: "center", justifyContent: "center" }}>
          <k.T style={{ fontFamily: serif, fontSize: 18, color: c.ink }}>{lead?.percent ?? ""}</k.T>
          <k.T style={{ fontFamily: sans, fontSize: 8, color: c.body }}>{lead?.name ?? ""}</k.T>
        </k.V>
      </k.V>
      <k.V style={{ flexGrow: 1, flexBasis: 0 }}>
        {rows.map((row, index) => (
          <k.V key={row.id} style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
            <k.V style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: palette[index % palette.length], marginRight: 8 }} />
            <k.T style={{ ...t.small, flexGrow: 1 }}>{row.name}</k.T>
            <k.T style={{ ...t.small, fontWeight: 700 }}>{row.percent}</k.T>
          </k.V>
        ))}
      </k.V>
    </k.V>
  );
}

function Money({ k, g }: { k: Kit; g: MoneyGroup }) {
  return (
    <k.V wrap={false} style={{ marginBottom: 8 }}>
      {g.rows.map((row) => (
        <k.V key={row.label} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderBottomWidth: 0.35, borderBottomColor: c.rule }}>
          <k.T style={t.small}>{row.label}</k.T>
          <k.T style={t.small}>{row.value}</k.T>
        </k.V>
      ))}
      <k.V style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 7 }}>
        <k.T style={{ fontFamily: sans, fontSize: 11, fontWeight: 700, color: c.ink }}>Totale</k.T>
        <k.T style={{ fontFamily: sans, fontSize: 11, fontWeight: 700, color: c.ink }}>{g.total}</k.T>
      </k.V>
    </k.V>
  );
}

const termIcons: Record<string, string> = { payment: "payment", validity: "calendar", notes: "document", general: "document" };
const nodeColors = [c.paper, "#C4B6A8", c.blush, c.ink];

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
          <SectionHead k={k} s={s} />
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
        </k.V>,
      );
    case "text":
      return wrap(
        <k.V>
          {s.heading ? <SectionHead k={k} s={s} /> : null}
          <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={t.body} />
        </k.V>,
      );
    case "image":
      return s.src ? (
        <k.V blockId={s.id} style={{ marginTop: inCol ? 0 : 14 }} wrap={false}>
          <k.Img src={s.src} alt={s.alt} style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 8 }} />
        </k.V>
      ) : null;
    case "highlights":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          {s.items.map((item) => (
            <k.T key={item.id} edit={anchor(s.id, `items.${item.id}.title`)} style={{ ...t.body, marginBottom: 4 }}>{`${item.title}: ${item.body}`}</k.T>
          ))}
        </k.V>,
      );
    case "services":
    case "options": {
      const options = s.kind === "options";
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          {options && s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, marginBottom: 8 }} /> : null}
          <LineTable
            k={k}
            blockId={s.id}
            rows={s.rows}
            columns={options ? optionsColumns(m, [30, 48, 22]) : servicesColumns(m, [24, 34, 8, 13, 8, 13])}
            head={{ paddingBottom: 6, borderBottomWidth: 0.45, borderBottomColor: c.rule }}
            headText={{ fontFamily: sans, fontSize: 8.4, fontWeight: 700, color: c.ink }}
            rowStyle={{ paddingVertical: 7, borderBottomWidth: 0.3, borderBottomColor: c.rule }}
            nameCell={{ fontFamily: sans, fontSize: 9.2, fontWeight: 700, color: c.ink }}
            cell={{ fontFamily: sans, fontSize: 8.8, color: c.body }}
            empty={t.small}
          />
        </k.V>,
      );
    }
    case "summary": {
      const one = s.groups.find((group) => group.key === "oneTime") ?? s.groups[0];
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          <k.V wrap={false} style={{ backgroundColor: c.sand, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 18, marginBottom: 12 }}>
            <k.T style={{ fontFamily: sans, fontSize: 10, color: c.ink }}>{one ? `Totale progetto (${one.caption})` : "Totale progetto"}</k.T>
            {one ? <k.Amount a="fade" cents={one.totalCents} text={one.total} format={euro} style={{ fontFamily: serif, fontSize: 32, color: c.ink, marginTop: 4 }} /> : null}
          </k.V>
          {s.groups.map((group) => (
            <Money key={group.key} k={k} g={group} />
          ))}
          {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, marginTop: 6 }} /> : null}
        </k.V>,
      );
    }
    case "timeline":
      return wrap(
        <k.V wrap={false}>
          <SectionHead k={k} s={s} />
          <k.V style={{ height: 16 }}>
            <k.V style={{ position: "absolute", top: 7, left: `${50 / s.steps.length}%`, right: `${50 / s.steps.length}%`, borderTopWidth: 0.8, borderTopColor: c.rule }} />
            <k.V style={{ flexDirection: "row" }}>
              {s.steps.map((step, index) => (
                <k.V key={step.id} style={{ flex: 1, alignItems: "center" }}>
                  <k.V style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: nodeColors[index % nodeColors.length], borderWidth: 0.8, borderColor: c.ink }} />
                </k.V>
              ))}
            </k.V>
          </k.V>
          <k.V style={{ flexDirection: "row", marginTop: 8 }} stack>
            {s.steps.map((step) => (
              <k.V key={step.id} style={{ flex: 1, paddingRight: 6 }}>
                <k.T edit={anchor(s.id, `steps.${step.id}.label`)} style={{ fontSize: 8.8, fontWeight: 700, color: c.ink }}>{step.label}</k.T>
                <k.T edit={anchor(s.id, `steps.${step.id}.title`)} style={t.small}>{step.title}</k.T>
              </k.V>
            ))}
          </k.V>
        </k.V>,
      );
    case "terms":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          <k.V style={{ flexDirection: inCol ? "column" : "row" }} stack>
            {s.columns.map((column, index) => (
              <k.V key={column.key} style={inCol ? { marginTop: index ? 8 : 0 } : { flex: 1, paddingLeft: index ? 12 : 0, borderLeftWidth: index ? 0.45 : 0, borderLeftColor: c.rule, marginLeft: index ? 8 : 0 }}>
                <Icon k={k} name={termIcons[column.key] ?? "document"} size={15} color={c.ink} />
                <k.T style={{ fontSize: 9.4, fontWeight: 700, color: c.ink, marginTop: 5 }}>{column.title}</k.T>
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
        <k.V>
          <k.V hover="box" blockId={m.acceptance?.invite ? "firma-invito" : undefined} style={{ backgroundColor: c.ink, borderRadius: 14, paddingVertical: 16, paddingHorizontal: 18, marginTop: 8 }}>
            <k.V style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <k.T edit={anchor(s.id, "heading")} style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: c.white }}>{s.heading}</k.T>
              <k.T style={{ color: c.terracottaSoft, fontSize: 14 }}>↗</k.T>
            </k.V>
            {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, color: c.white, marginTop: 8 }} /> : null}
            <k.V style={{ flexDirection: "row", marginTop: 20 }}>
              {(["Data", "Firma"] as const).map((label, index) => (
                <k.V key={label} style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", marginLeft: index ? 24 : 0 }}>
                  <k.T style={{ fontSize: 9, color: c.white, marginRight: 8 }}>{label}</k.T>
                  <AcceptanceValue k={k} m={m} field={label === "Data" ? "date" : "firma"} color={c.white} lineStyle={{ flexGrow: 1, borderBottomWidth: 0.7, borderBottomColor: c.white }} />
                </k.V>
              ))}
            </k.V>
          </k.V>
        </k.V>,
        14,
        true,
      );
    case "chart":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          <ChartBody k={k} m={m} s={s} theme={terraChart()} width={col} />
        </k.V>,
        16,
        true,
      );
    default:
      return null;
  }
}

function terraChart(): ChartTheme {
  return {
    page: c.paper,
    ink: c.ink,
    soft: c.body,
    muted: c.olive,
    rule: c.rule,
    track: c.sand,
    palette: [c.terracottaSoft, c.olive, c.ink, c.blush, c.sand, c.rule],
    ...chartType(sans, c.ink, c.olive, serif),
    radius: 4,
  };
}

export function renderTerra(k: Kit, m: DocModel): ReactElement[] {
  const pages: ReactElement[] = [];
  if (m.cover) pages.push(<Cover key="cover" k={k} m={m} />);
  m.pages.forEach((sections, index) => {
    const showDonut = sections.some((section) => section.kind === "services") && m.breakdown.length > 0;
    pages.push(
      <k.Page key={`p${index}`} label={`Pagina ${index + 2}`} style={{ backgroundColor: c.paper, color: c.body, fontFamily: sans, paddingHorizontal: P, paddingTop: 28, paddingBottom: 28 }}>
        <Watermark k={k} m={m} style={{ color: c.olive }} />
        <k.V style={{ position: "absolute", top: 0, right: 0, width: 90, height: 54, backgroundColor: c.olive, borderBottomLeftRadius: 54 }} />
        <Header k={k} m={m} />
        {sections.map((section, position) => (
          <Block key={section.id} k={k} m={m} s={section} first={position === 0} />
        ))}
        {showDonut ? (
          <k.V style={{ marginTop: 16 }}>
            <k.T style={{ fontFamily: sans, fontSize: 8.8, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", color: c.ink, marginBottom: 10 }}>Ripartizione attività</k.T>
            <Donut k={k} m={m} />
          </k.V>
        ) : null}
      </k.Page>,
    );
  });
  return pages;
}

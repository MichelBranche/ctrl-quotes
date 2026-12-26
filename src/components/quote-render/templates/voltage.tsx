import type { ReactElement } from "react";
import { fonts, type Kit, type Style } from "../kit";
import { euro, fitTitle, type DocModel, type Section, mayBreak } from "../model";
import { chartType, ChartBody, slicePath, type ChartTheme } from "./charts";
import { AcceptanceValue, anchor, conditionAnchor, highlightGlyph, Icon, LineTable, optionsColumns, pad, Paras, RowColumns, servicesColumns, Watermark } from "./shared";

/** Voltage Grid: Anton display, cobalt + acid yellow, brutalist photo, square timeline, real cost donut. */

const c = {
  paper: "#F7F5F1",
  black: "#0B0B0B",
  blue: "#0B16FF",
  yellow: "#E8FA00",
  grey: "#E7E5E2",
  mid: "#A5A4A1",
  rule: "#383838",
  muted: "#424242",
  white: "#FFFFFF",
};
const P = 31;
const sans = fonts.sans;
const display = fonts.anton;
const mono = fonts.mono;

const t = {
  body: { fontFamily: mono, fontSize: 9, lineHeight: 1.35, color: c.black } as Style,
  small: { fontFamily: mono, fontSize: 8.6, lineHeight: 1.34, color: c.muted } as Style,
};

function SectionHead({ k, s }: { k: Kit; s: Section }) {
  return (
    <k.V style={{ flexDirection: "row", alignItems: "baseline", marginBottom: 10, paddingBottom: 6, borderBottomWidth: 0.8, borderBottomColor: c.black }}>
      {s.no ? <k.T style={{ fontFamily: sans, fontSize: 9.2, fontWeight: 800, color: c.black, width: 28 }}>{pad(s.no)}</k.T> : null}
      <k.T edit={"heading" in s ? anchor(s.id, "heading") : undefined} style={{ fontFamily: sans, fontSize: 9.2, fontWeight: 800, letterSpacing: 0.3, textTransform: "uppercase", color: c.black }}>
        {"heading" in s ? s.heading : ""}
      </k.T>
    </k.V>
  );
}

function Header({ k, m }: { k: Kit; m: DocModel }) {
  return (
    <k.V fixed style={{ marginBottom: 14 }}>
      <k.V style={{ flexDirection: "row", justifyContent: "space-between", paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: c.black }}>
        <k.T style={{ fontFamily: sans, fontSize: 9, fontWeight: 800, textTransform: "uppercase" }}>{m.header.title}</k.T>
        <k.PageNo style={{ fontFamily: mono, fontSize: 9 }} format={(page, total) => `P. ${pad(page)} / ${pad(total)}`} />
      </k.V>
    </k.V>
  );
}

function Cover({ k, m }: { k: Kit; m: DocModel }) {
  const cover = m.cover;
  if (!cover) return null;
  const size = fitTitle(cover.title, 54, 34);
  const meta = [
    { label: "Data", value: cover.dateShort },
    ...(cover.validityShort ? [{ label: "Validità", value: cover.validityShort }] : []),
    ...(cover.project ? [{ label: "Progetto", value: cover.project, edit: anchor(cover.id, "project") }] : []),
  ];
  return (
    <k.Page cover label="Copertina" style={{ backgroundColor: c.paper, color: c.black, fontFamily: sans }}>
      <Watermark k={k} m={m} style={{ color: c.muted }} />
      <k.V blockId={cover.id ?? undefined} style={{ flexGrow: 1, paddingHorizontal: P, paddingTop: 28 }}>
        <k.V a="fade" style={{ flexDirection: "row", justifyContent: "space-between", paddingBottom: 10, borderBottomWidth: 1.2, borderBottomColor: c.black }}>
          <k.T style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.6, textTransform: "uppercase" }}>Proposta commerciale</k.T>
          <k.T style={{ fontFamily: mono, fontSize: 9 }}>{`N. ${cover.number}\n${cover.dateShort}`}</k.T>
        </k.V>
        <k.T a="rise" edit={anchor(cover.id, "title")} style={{ fontFamily: display, fontSize: size, lineHeight: 1.02, letterSpacing: -0.4, textTransform: "uppercase", marginTop: 22, maxWidth: "96%" }}>
          {cover.title}
        </k.T>
        {cover.subtitle ? (
          <k.T edit={anchor(cover.id, "subtitle", "multiline")} style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", marginTop: 18, maxWidth: 340, lineHeight: 1.25 }}>
            {cover.subtitle}
          </k.T>
        ) : null}
        {m.issuer.tagline ? <k.T edit={anchor(cover.id, "tagline")} style={{ fontSize: 10, fontWeight: 700, marginTop: 8 }}>{m.issuer.tagline}</k.T> : null}
      </k.V>
      <k.V style={{ height: 268, marginHorizontal: 0 }}>
        <k.V style={{ position: "absolute", left: 0, right: 0, top: 28, height: 36, backgroundColor: c.blue }} />
        <k.V style={{ position: "absolute", left: 0, top: 64, width: 78, bottom: 0, backgroundColor: c.blue }} />
        <k.V style={{ position: "absolute", left: 18, bottom: 18, width: 52, height: 52, backgroundColor: c.yellow }} />
        {cover.coverPhoto ? (
          <k.V style={{ position: "absolute", left: 78, right: 0, top: 64, bottom: 0 }}>
            <k.Img src={cover.coverPhoto} style={{ width: 517, height: 204, objectFit: "cover" }} />
          </k.V>
        ) : null}
      </k.V>
      <k.V style={{ height: 72, paddingHorizontal: P, justifyContent: "center" }}>
        <k.V style={{ flexDirection: "row" }} stack>
          {meta.map((item, index) => (
            <k.V key={item.label} style={{ flex: 1, paddingLeft: index ? 12 : 0, borderLeftWidth: index ? 0.7 : 0, borderLeftColor: c.black }}>
              <k.T style={{ fontFamily: mono, fontSize: 8, textTransform: "uppercase" }}>{item.label}</k.T>
              <k.T edit={"edit" in item ? item.edit : undefined} style={{ fontFamily: mono, fontSize: 9.2, marginTop: 3 }}>{item.value}</k.T>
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
  const size = 112;
  const center = size / 2;
  const palette = [c.blue, c.yellow, c.black, c.mid, c.grey, c.rule];
  const start = -Math.PI / 2;
  return (
    <k.V wrap={false} stack style={{ flexDirection: "row", alignItems: "center" }}>
      <k.V style={{ flexGrow: 1, flexBasis: 0, marginRight: 16 }}>
        {rows.map((row, index) => (
          <k.V key={row.id} style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
            <k.V style={{ width: 10, height: 10, backgroundColor: palette[index % palette.length], marginRight: 8, borderWidth: index === 1 ? 0.6 : 0, borderColor: c.black }} />
            <k.T style={{ ...t.small, flexGrow: 1, color: c.black }}>{row.name}</k.T>
            <k.T style={{ fontFamily: mono, fontSize: 8.6, fontWeight: 600 }}>{row.percent}</k.T>
          </k.V>
        ))}
      </k.V>
      <k.Svg a="donut" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {rows.map((row, index) => {
          const from = start + rows.slice(0, index).reduce((sum, item) => sum + item.share, 0) * Math.PI * 2;
          const to = rows.length === 1 ? from + Math.PI * 2 : from + row.share * Math.PI * 2;
          return <k.Path key={row.id} d={slicePath(center, center, center - 1, (center - 1) * 0.58, from, to)} fill={palette[index % palette.length]} stroke={c.paper} strokeWidth={1.2} />;
        })}
      </k.Svg>
    </k.V>
  );
}

const termIcons: Record<string, string> = { payment: "payment", validity: "calendar", notes: "document", general: "document" };
const tileBg = [c.yellow, c.grey, c.yellow];

function Block({ k, m, s, first, col }: { k: Kit; m: DocModel; s: Section; first: boolean; col?: number }): ReactElement | null {
  const inCol = col !== undefined;
  const wrap = (children: ReactElement, gap = 14, keep = false) => (
    <k.V blockId={s.id} a="rise" keep={(!inCol && keep && !mayBreak(m.print, s.id)) || undefined} breakBefore={(!inCol && m.print.fresh.has(s.id)) || undefined} style={{ marginTop: first || inCol ? 0 : gap }}>
      {children}
    </k.V>
  );
  switch (s.kind) {
    case "row":
      return wrap(<RowColumns k={k} s={s} gap={14} render={(section, width) => <Block k={k} m={m} s={section} first col={width} />} />, 14, true);
    case "intro":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          <k.V stack style={{ flexDirection: "row" }}>
            <k.T edit={anchor(s.id, "heading")} style={{ width: "54%", fontFamily: display, fontSize: 28, lineHeight: 0.94, textTransform: "uppercase", paddingRight: 12 }}>
              {s.heading}
            </k.T>
            <k.V style={{ flexGrow: 1, flexBasis: 0, borderLeftWidth: 0.6, borderLeftColor: c.black, paddingLeft: 12 }}>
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
        <k.V blockId={s.id} style={{ marginTop: inCol ? 0 : 12 }} wrap={false}>
          <k.Img src={s.src} alt={s.alt} style={{ width: "100%", height: 150, objectFit: "cover" }} />
        </k.V>
      ) : null;
    case "highlights":
      return wrap(
        <k.V stack style={{ flexDirection: "row" }}>
          {s.items.map((item, index) => (
            <k.V key={item.id} style={{ flex: 1, backgroundColor: tileBg[index % tileBg.length], padding: 12, marginLeft: index ? 8 : 0, minHeight: 92 }}>
              <Icon k={k} name={highlightGlyph.bold[item.icon] ?? "results"} size={18} color={c.black} />
              <k.T edit={anchor(s.id, `items.${item.id}.title`)} style={{ fontFamily: display, fontSize: 14, textTransform: "uppercase", marginTop: 8 }}>{item.title}</k.T>
              <k.T edit={anchor(s.id, `items.${item.id}.body`, "multiline")} style={{ ...t.small, color: c.black, marginTop: 4 }}>{item.body}</k.T>
            </k.V>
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
            head={{ backgroundColor: c.black, paddingVertical: 6, paddingHorizontal: 6 }}
            headText={{ fontFamily: sans, fontSize: 8.4, fontWeight: 700, color: c.white, textTransform: "uppercase" }}
            rowStyle={{ paddingVertical: 6, paddingHorizontal: 6, borderBottomWidth: 0.35, borderBottomColor: c.rule }}
            nameCell={{ fontFamily: mono, fontSize: 8.8, fontWeight: 600, color: c.black }}
            cell={{ fontFamily: mono, fontSize: 8.6, color: c.black }}
            empty={t.small}
          />
          {!options && m.breakdown.length ? (
            <k.V style={{ marginTop: 14 }}>
              <k.T style={{ fontFamily: sans, fontSize: 9.2, fontWeight: 800, textTransform: "uppercase", marginBottom: 8 }}>Ripartizione costi</k.T>
              <Donut k={k} m={m} />
            </k.V>
          ) : null}
        </k.V>,
      );
    }
    case "summary": {
      const one = s.groups.find((group) => group.key === "oneTime") ?? s.groups[0];
      const monthly = s.groups.find((group) => group.key === "monthly");
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          <k.V wrap={false} style={{ backgroundColor: c.blue, paddingVertical: 16, paddingHorizontal: 16, marginBottom: 10 }}>
            <k.V style={{ position: "absolute", top: 0, right: 0, width: 28, height: 28, backgroundColor: c.yellow }} />
            <k.T style={{ fontFamily: sans, fontSize: 9, fontWeight: 800, color: c.white, textTransform: "uppercase" }}>{one ? `Totale progetto (${one.caption})` : "Totale progetto"}</k.T>
            {one ? <k.Amount a="fade" cents={one.totalCents} text={one.total} format={euro} style={{ fontFamily: display, fontSize: 40, color: c.white, marginTop: 6 }} /> : null}
          </k.V>
          <k.V stack style={{ flexDirection: "row" }}>
            {monthly ? (
              <k.V style={{ width: "42%", backgroundColor: c.grey, padding: 12, marginRight: 12 }}>
                <k.T style={{ fontFamily: sans, fontSize: 8.6, fontWeight: 800, textTransform: "uppercase" }}>Canone mensile</k.T>
                <k.T style={{ fontFamily: display, fontSize: 26, marginTop: 4 }}>{monthly.total}</k.T>
              </k.V>
            ) : null}
            <k.V style={{ flexGrow: 1, flexBasis: 0 }}>
              {(one ?? s.groups[0])?.rows.map((row) => (
                <k.V key={row.label} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, borderBottomWidth: 0.4, borderBottomColor: c.rule }}>
                  <k.T style={t.small}>{row.label}</k.T>
                  <k.T style={t.body}>{row.value}</k.T>
                </k.V>
              ))}
              {one ? (
                <k.V style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 6 }}>
                  <k.T style={{ fontFamily: sans, fontSize: 10, fontWeight: 800 }}>Totale</k.T>
                  <k.T style={{ fontFamily: sans, fontSize: 10, fontWeight: 800 }}>{one.total}</k.T>
                </k.V>
              ) : null}
            </k.V>
          </k.V>
          {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, marginTop: 6 }} /> : null}
        </k.V>,
      );
    }
    case "timeline":
      return wrap(
        <k.V wrap={false}>
          <SectionHead k={k} s={s} />
          <k.V style={{ height: 16 }}>
            <k.V style={{ position: "absolute", top: 7, left: `${50 / s.steps.length}%`, right: `${50 / s.steps.length}%`, borderTopWidth: 1, borderTopColor: c.black }} />
            <k.V style={{ flexDirection: "row" }}>
              {s.steps.map((step, index) => (
                <k.V key={step.id} style={{ flex: 1, alignItems: "center" }}>
                  <k.V style={{ width: 12, height: 12, backgroundColor: index === s.steps.length - 1 ? c.yellow : c.paper, borderWidth: 1.1, borderColor: c.black }} />
                </k.V>
              ))}
            </k.V>
          </k.V>
          <k.V style={{ flexDirection: "row", marginTop: 8 }} stack>
            {s.steps.map((step) => (
              <k.V key={step.id} style={{ flex: 1 }}>
                <k.T edit={anchor(s.id, `steps.${step.id}.label`)} style={{ fontFamily: sans, fontSize: 8.4, fontWeight: 800, textTransform: "uppercase" }}>{step.label}</k.T>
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
              <k.V key={column.key} style={inCol ? { marginTop: index ? 8 : 0 } : { flex: 1, paddingLeft: index ? 10 : 0, borderLeftWidth: index ? 0.5 : 0, borderLeftColor: c.rule, marginLeft: index ? 8 : 0 }}>
                <Icon k={k} name={termIcons[column.key] ?? "document"} size={15} color={c.black} />
                <k.T style={{ fontFamily: sans, fontSize: 9, fontWeight: 800, textTransform: "uppercase", marginTop: 5 }}>{column.title}</k.T>
                <k.T edit={conditionAnchor(s.id, column)} style={{ ...t.small, marginTop: 4 }}>{column.body}</k.T>
              </k.V>
            ))}
          </k.V>
        </k.V>,
        12,
        true,
      );
    case "contacts":
      return wrap(
        <k.V hover="box" blockId={m.acceptance?.invite ? "firma-invito" : undefined} style={{ backgroundColor: c.yellow, paddingVertical: 16, paddingHorizontal: 16 }}>
          <k.V style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <k.T edit={anchor(s.id, "heading")} style={{ fontFamily: sans, fontSize: 9.2, fontWeight: 800, textTransform: "uppercase" }}>{s.heading}</k.T>
            <k.T style={{ fontSize: 16 }}>↗</k.T>
          </k.V>
          {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, color: c.black, marginTop: 8 }} /> : null}
          <k.V style={{ flexDirection: "row", marginTop: 18 }}>
            {(["Data", "Firma"] as const).map((label, index) => (
              <k.V key={label} style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", marginLeft: index ? 24 : 0 }}>
                <k.T style={{ fontFamily: sans, fontSize: 9, fontWeight: 700, marginRight: 8 }}>{label}</k.T>
                <AcceptanceValue k={k} m={m} field={label === "Data" ? "date" : "firma"} color={c.black} lineStyle={{ flexGrow: 1, borderBottomWidth: 0.8, borderBottomColor: c.black }} />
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
          <SectionHead k={k} s={s} />
          <ChartBody k={k} m={m} s={s} theme={voltageChart()} width={col} />
        </k.V>,
        14,
        true,
      );
    default:
      return null;
  }
}

function voltageChart(): ChartTheme {
  return {
    page: c.paper,
    ink: c.black,
    soft: c.muted,
    muted: c.muted,
    rule: c.mid,
    track: c.grey,
    palette: [c.blue, c.yellow, c.black, c.mid, "#6E6E6E", c.grey],
    ...chartType(sans, c.black, c.muted),
    radius: 0,
  };
}

export function renderVoltage(k: Kit, m: DocModel): ReactElement[] {
  const pages: ReactElement[] = [];
  if (m.cover) pages.push(<Cover key="cover" k={k} m={m} />);
  m.pages.forEach((sections, index) => {
    pages.push(
      <k.Page key={`p${index}`} label={`Pagina ${index + 2}`} style={{ backgroundColor: c.paper, color: c.black, fontFamily: sans, paddingHorizontal: P, paddingTop: 26, paddingBottom: 26 }}>
        <Watermark k={k} m={m} style={{ color: c.muted }} />
        <Header k={k} m={m} />
        {sections.map((section, position) => (
          <Block key={section.id} k={k} m={m} s={section} first={position === 0} />
        ))}
      </k.Page>,
    );
  });
  return pages;
}

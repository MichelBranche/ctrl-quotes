import type { ReactElement } from "react";
import { fonts, type Kit, type Style } from "../kit";
import { euro, fitTitle, subtitleLines, titleLines, type DocModel, type MoneyGroup, type Section, mayBreak } from "../model";
import { chartPalette, chartType, ChartBody, type ChartTheme } from "./charts";
import { AcceptanceValue, anchor, Brand, conditionAnchor, Icon, LineTable, optionsColumns, pad, Paras, RowColumns, servicesColumns, Watermark } from "./shared";

/** Monolith: brutalist concrete diagonal on black, massive display title, warm paper interiors. */

const c = {
  paper: "#F7F5F0",
  black: "#181818",
  blackDeep: "#141414",
  text: "#151515",
  muted: "#555555",
  rule: "#A6A3A0",
  soft: "#CFCBC5",
  white: "#FFFFFF",
};
const P = 34;
const sans = fonts.sans;
const display = fonts.display;

const t = {
  body: { fontSize: 10.4, lineHeight: 1.42, color: c.text } as Style,
  small: { fontSize: 9.2, lineHeight: 1.38, color: c.muted } as Style,
};

function SectionHead({ k, s, extra }: { k: Kit; s: Section; extra?: string }) {
  return (
    <k.V style={{ flexDirection: "row", alignItems: "baseline", marginBottom: 12, paddingBottom: 8, borderBottomWidth: 0.5, borderBottomColor: c.rule }}>
      {s.no ? <k.T style={{ fontSize: 9, fontWeight: 800, letterSpacing: 0.6, color: c.text, width: 28 }}>{pad(s.no)}</k.T> : null}
      <k.T edit={"heading" in s ? anchor(s.id, "heading") : undefined} style={{ fontSize: 9.4, fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase", color: c.text }}>
        {"heading" in s ? s.heading : ""}
        {extra ? <k.T style={{ fontWeight: 500, letterSpacing: 0 }}>{`  ${extra}`}</k.T> : null}
      </k.T>
    </k.V>
  );
}

function Header({ k, m }: { k: Kit; m: DocModel }) {
  return (
    <k.V fixed style={{ marginBottom: 18 }}>
      <k.V style={{ flexDirection: "row", alignItems: "flex-end", paddingBottom: 10, borderBottomWidth: 0.6, borderBottomColor: c.black }}>
        <k.T style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", color: c.text, flexGrow: 1 }}>{m.header.title}</k.T>
        <k.T style={{ fontSize: 9, color: c.muted, marginRight: 16 }}>{m.issuer.display}</k.T>
        <k.PageNo style={{ fontSize: 9, fontWeight: 700, color: c.text }} format={(page, total) => `${pad(page)} / ${pad(total)}`} />
      </k.V>
    </k.V>
  );
}

function Cover({ k, m }: { k: Kit; m: DocModel }) {
  const cover = m.cover;
  if (!cover) return null;
  const size = fitTitle(cover.title, 52, 32);
  const meta = [
    { label: "Data", value: cover.date },
    ...(cover.validity ? [{ label: "Validità", value: cover.validity }] : []),
    ...(cover.project ? [{ label: "Progetto", value: cover.project, edit: anchor(cover.id, "project") }] : []),
  ];
  return (
    <k.Page cover label="Copertina" style={{ backgroundColor: c.blackDeep, color: c.white, fontFamily: sans }}>
      {cover.coverPhoto ? (
        <k.V style={{ position: "absolute", top: 0, left: 0, width: 595.28, height: 841.89 }}>
          <k.Img a="fade" src={cover.coverPhoto} style={{ width: 595.28, height: 841.89, objectFit: "cover" }} />
        </k.V>
      ) : null}
      <Watermark k={k} m={m} style={{ color: "#BDBDBD" }} />
      <k.V blockId={cover.id ?? undefined} style={{ flexGrow: 1, paddingHorizontal: P, paddingTop: 32 }}>
        <k.V a="fade" style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <k.V>
            <Brand k={k} m={m} dark height={18} nameStyle={{ fontSize: 12, fontWeight: 600, color: c.white }} />
            <k.V style={{ width: 0.7, height: 28, backgroundColor: c.white, marginTop: 10, marginLeft: 2 }} />
          </k.V>
          <k.T style={{ fontSize: 9, lineHeight: 1.4, color: c.white, textAlign: "right" }}>{`Proposta commerciale\nN. ${cover.number}`}</k.T>
        </k.V>
        <k.T a="rise" edit={anchor(cover.id, "title")} style={{ fontFamily: display, fontSize: size, lineHeight: 0.9, letterSpacing: -1.6, color: c.white, marginTop: 56, maxWidth: "92%", textTransform: "uppercase" }}>
          {titleLines(cover.title)}
        </k.T>
        {cover.subtitle ? (
          <k.T a="fade" i={2} edit={anchor(cover.id, "subtitle", "multiline")} style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.4, textTransform: "uppercase", color: c.white, marginTop: 18, lineHeight: 1.35 }}>
            {subtitleLines(cover.subtitle)}
          </k.T>
        ) : null}
        <k.V style={{ width: 40, height: 1.2, backgroundColor: c.white, marginTop: 16 }} />
        {m.issuer.tagline ? <k.T edit={anchor(cover.id, "tagline")} style={{ fontSize: 10, color: c.white, marginTop: 10 }}>{m.issuer.tagline}</k.T> : null}
      </k.V>
      <k.V style={{ height: 78, backgroundColor: c.paper, paddingHorizontal: P, justifyContent: "center" }}>
        <k.V style={{ flexDirection: "row" }} stack>
          {meta.map((item, index) => (
            <k.V key={item.label} style={{ flex: 1, paddingLeft: index ? 14 : 0, borderLeftWidth: index ? 0.6 : 0, borderLeftColor: c.rule }}>
              <k.T style={{ fontSize: 8, fontWeight: 700, letterSpacing: 1.1, textTransform: "uppercase", color: c.muted }}>{item.label}</k.T>
              <k.T edit={"edit" in item ? item.edit : undefined} style={{ fontSize: 10, color: c.text, marginTop: 4 }}>
                {item.value}
              </k.T>
            </k.V>
          ))}
        </k.V>
      </k.V>
    </k.Page>
  );
}

function Money({ k, g }: { k: Kit; g: MoneyGroup }) {
  return (
    <k.V wrap={false} style={{ marginBottom: 10 }}>
      {g.rows.map((row) => (
        <k.V key={row.label} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderBottomWidth: 0.35, borderBottomColor: c.soft }}>
          <k.T style={t.small}>{row.label}</k.T>
          <k.T style={{ ...t.small, color: c.text }}>{row.value}</k.T>
        </k.V>
      ))}
      <k.V style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 8 }}>
        <k.T style={{ fontSize: 11, fontWeight: 800, color: c.text }}>Totale</k.T>
        <k.T style={{ fontSize: 11, fontWeight: 800, color: c.text }}>{g.total}</k.T>
      </k.V>
    </k.V>
  );
}

const termIcons: Record<string, string> = { payment: "stack", validity: "calendar", notes: "document", general: "document" };

function Block({ k, m, s, first, col }: { k: Kit; m: DocModel; s: Section; first: boolean; col?: number }): ReactElement | null {
  const inCol = col !== undefined;
  const wrap = (children: ReactElement, gap = 18, keep = false) => (
    <k.V
      blockId={s.id}
      a="rise"
      keep={(!inCol && keep && !mayBreak(m.print, s.id)) || undefined}
      breakBefore={(!inCol && m.print.fresh.has(s.id)) || undefined}
      style={{ marginTop: first || inCol ? 0 : gap }}
    >
      {children}
    </k.V>
  );
  switch (s.kind) {
    case "row":
      return wrap(<RowColumns k={k} s={s} gap={18} render={(section, width) => <Block k={k} m={m} s={section} first col={width} />} />, 18, true);
    case "intro":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          <k.V stack style={{ flexDirection: "row" }}>
            <k.T edit={anchor(s.id, s.lead ? "lead" : "heading", s.lead ? "multiline" : "line")} style={{ width: "58%", fontSize: 24, fontWeight: 800, letterSpacing: -0.8, lineHeight: 1.05, color: c.text, paddingRight: 16 }}>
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
          {m.cover?.interiorPhoto ? <k.Img a="fade" src={m.cover.interiorPhoto} alt="" style={{ width: "100%", height: 118, objectFit: "cover", marginTop: 16 }} /> : null}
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
        <k.V blockId={s.id} a="fade" style={{ marginTop: inCol ? 0 : 16 }} wrap={false}>
          <k.Img src={s.src} alt={s.alt} style={{ width: "100%", height: inCol ? 150 : 180, objectFit: "cover" }} />
          {s.caption ? <k.T edit={anchor(s.id, "caption")} style={{ ...t.small, marginTop: 5 }}>{s.caption}</k.T> : null}
        </k.V>
      ) : null;
    case "highlights":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          {s.items.map((item) => (
            <k.V key={item.id} style={{ marginBottom: 8 }}>
              <k.T edit={anchor(s.id, `items.${item.id}.title`)} style={{ fontSize: 11, fontWeight: 700, color: c.text }}>{item.title}</k.T>
              <k.T edit={anchor(s.id, `items.${item.id}.body`, "multiline")} style={t.small}>{item.body}</k.T>
            </k.V>
          ))}
        </k.V>,
      );
    case "services":
    case "options": {
      const options = s.kind === "options";
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} extra={options ? "(non incluse nel totale)" : undefined} />
          {options && s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, marginBottom: 8 }} /> : null}
          <LineTable
            k={k}
            blockId={s.id}
            rows={s.rows}
            columns={options ? optionsColumns(m, [28, 50, 22]) : servicesColumns(m, [22, 36, 8, 13, 8, 13])}
            head={{ paddingBottom: 7, borderBottomWidth: 0.6, borderBottomColor: c.black }}
            headText={{ fontSize: 8.6, fontWeight: 700, color: c.text }}
            rowStyle={{ paddingVertical: 7, borderBottomWidth: 0.3, borderBottomColor: c.soft, alignItems: "center" }}
            nameCell={{ fontSize: 9.2, fontWeight: 700, color: c.text, lineHeight: 1.3 }}
            cell={{ fontSize: 8.8, color: c.muted, lineHeight: 1.34 }}
            empty={{ ...t.small }}
          />
        </k.V>,
      );
    }
    case "summary": {
      const one = s.groups.find((group) => group.key === "oneTime") ?? s.groups[0];
      return wrap(
        <k.V>
          <k.V wrap={false} style={{ backgroundColor: c.black, minHeight: 132, marginHorizontal: -P, paddingHorizontal: P, paddingVertical: 18, marginBottom: 14, flexDirection: "row" }}>
            <k.V style={{ flexGrow: 1, flexBasis: 0, paddingRight: 12 }}>
              <k.T edit={anchor(s.id, "heading")} style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", color: c.white }}>{`${s.no ? `${pad(s.no)} / ` : ""}${s.heading}`}</k.T>
              {one ? <k.Amount a="fade" cents={one.totalCents} text={one.total} format={euro} style={{ fontFamily: display, fontSize: 36, color: c.white, marginTop: 10, letterSpacing: -1 }} /> : null}
              <k.T style={{ fontSize: 9, letterSpacing: 0.8, textTransform: "uppercase", color: "#D0D0D0", marginTop: 6 }}>{one ? `Totale progetto (${one.caption})` : "Totale progetto"}</k.T>
            </k.V>
            {m.cover?.interiorPhoto ? (
              <k.V style={{ width: 168, height: 108 }}>
                <k.Img src={m.cover.interiorPhoto} alt="" style={{ width: 168, height: 108, objectFit: "cover" }} />
              </k.V>
            ) : null}
          </k.V>
          {s.groups.map((group) => (
            <k.V key={group.key} style={{ marginBottom: 8 }}>
              {group.key !== "oneTime" ? <k.T style={{ fontSize: 10, fontWeight: 700, color: c.text, marginBottom: 4 }}>{`${group.title}${group.caption ? ` (${group.caption})` : ""}`}</k.T> : null}
              <Money k={k} g={group} />
            </k.V>
          ))}
          {s.notices.map((notice) => (
            <k.T key={notice} style={{ ...t.small, marginTop: 4 }}>{notice}</k.T>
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
            <k.V a="line" style={{ position: "absolute", top: 7, left: `${50 / s.steps.length}%`, right: `${50 / s.steps.length}%`, borderTopWidth: 0.8, borderTopColor: c.black }} />
            <k.V style={{ flexDirection: "row" }}>
              {s.steps.map((step, index) => (
                <k.V key={step.id} style={{ flex: 1, alignItems: "center" }}>
                  <k.V a="node" i={index} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: index === s.steps.length - 1 ? c.black : c.paper, borderWidth: 1, borderColor: c.black }} />
                </k.V>
              ))}
            </k.V>
          </k.V>
          <k.V style={{ flexDirection: "row", marginTop: 8 }} stack>
            {s.steps.map((step) => (
              <k.V key={step.id} style={{ flex: 1, paddingRight: 6 }}>
                <k.T edit={anchor(s.id, `steps.${step.id}.label`)} style={{ fontSize: 8.8, fontWeight: 700, color: c.text }}>{step.label}</k.T>
                <k.T edit={anchor(s.id, `steps.${step.id}.title`)} style={{ ...t.small, marginTop: 2 }}>{step.title}</k.T>
              </k.V>
            ))}
          </k.V>
        </k.V>,
        14,
      );
    case "terms":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          <k.V style={{ flexDirection: inCol ? "column" : "row" }} stack>
            {s.columns.map((column, index) => (
              <k.V key={column.key} style={inCol ? { marginTop: index ? 10 : 0 } : { flex: 1, paddingLeft: index ? 12 : 0, marginLeft: index ? 8 : 0, borderLeftWidth: index ? 0.5 : 0, borderLeftColor: c.rule }}>
                <k.V style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
                  <Icon k={k} name={termIcons[column.key] ?? "document"} size={14} color={c.black} width={1.5} />
                  <k.T style={{ fontSize: 9.4, fontWeight: 700, color: c.text, marginLeft: 6 }}>{column.title}</k.T>
                </k.V>
                <k.T edit={conditionAnchor(s.id, column)} style={t.small}>{column.body}</k.T>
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
          <k.V hover="box" blockId={m.acceptance?.invite ? "firma-invito" : undefined} style={{ backgroundColor: c.black, marginHorizontal: -P, paddingHorizontal: P, paddingVertical: 18, minHeight: 108 }}>
            <k.V style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <k.T edit={anchor(s.id, "heading")} style={{ fontSize: 9.4, fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase", color: c.white }}>{s.heading}</k.T>
              <k.T style={{ fontSize: 16, color: c.white }}>↗</k.T>
            </k.V>
            {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, color: "#D8D8D8", marginTop: 8 }} /> : null}
            <k.V style={{ flexDirection: "row", marginTop: 22 }}>
              {(["Data", "Firma"] as const).map((label, index) => (
                <k.V key={label} style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", marginLeft: index ? 28 : 0 }}>
                  <k.T style={{ fontSize: 9, color: c.white, marginRight: 8 }}>{label}</k.T>
                  <AcceptanceValue k={k} m={m} field={label === "Data" ? "date" : "firma"} color={c.white} lineStyle={{ flexGrow: 1, borderBottomWidth: 0.7, borderBottomColor: c.white, marginBottom: 2 }} />
                </k.V>
              ))}
            </k.V>
          </k.V>
        </k.V>,
        16,
        true,
      );
    case "chart":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} />
          <ChartBody k={k} m={m} s={s} theme={monolithChart()} width={col} />
        </k.V>,
        18,
        true,
      );
    default:
      return null;
  }
}

function monolithChart(): ChartTheme {
  return {
    page: c.paper,
    ink: c.text,
    soft: c.muted,
    muted: c.muted,
    rule: c.soft,
    track: "#E8E4DC",
    palette: chartPalette(c.black, c.muted, c.paper),
    ...chartType(sans, c.text, c.muted),
    radius: 0,
  };
}

export function renderMonolith(k: Kit, m: DocModel): ReactElement[] {
  const pages: ReactElement[] = [];
  if (m.cover) pages.push(<Cover key="cover" k={k} m={m} />);
  m.pages.forEach((sections, index) => {
    pages.push(
      <k.Page key={`p${index}`} label={`Pagina ${index + 2}`} style={{ backgroundColor: c.paper, color: c.text, fontFamily: sans, paddingHorizontal: P, paddingTop: 28, paddingBottom: 28 }}>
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

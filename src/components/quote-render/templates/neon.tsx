import type { ReactElement } from "react";
import { fonts, type Kit, type Style } from "../kit";
import { euro, fitTitle, titleLines, type DocModel, type MoneyGroup, type Section, mayBreak } from "../model";
import { chartType, ChartBody, type ChartTheme } from "./charts";
import { AcceptanceValue, anchor, Brand, conditionAnchor, Icon, LineTable, optionsColumns, pad, Paras, RowColumns, servicesColumns, Watermark } from "./shared";

/** Neon Orbit: dark mode + acid lime, rounded panels, geometric interior instead of a portrait. */

const c = {
  neon: "#80FA02",
  ink: "#0F0F0F",
  deep: "#0B0C0B",
  white: "#FFFFFF",
  muted: "#C8C8C8",
  rule: "#7B7B7B",
};
const P = 32;
const sans = fonts.manrope;

const t = {
  body: { fontSize: 10, lineHeight: 1.4, color: c.white } as Style,
  small: { fontSize: 9, lineHeight: 1.36, color: c.muted } as Style,
};

function SectionHead({ k, s, dark }: { k: Kit; s: Section; dark: boolean }) {
  const color = dark ? c.white : c.ink;
  return (
    <k.V style={{ flexDirection: "row", alignItems: "baseline", marginBottom: 10, paddingBottom: 6, borderBottomWidth: 0.4, borderBottomColor: dark ? c.rule : "#1A1A1A" }}>
      {s.no ? <k.T style={{ fontSize: 8.8, fontWeight: 700, color, width: 28 }}>{pad(s.no)}</k.T> : null}
      <k.T edit={"heading" in s ? anchor(s.id, "heading") : undefined} style={{ fontSize: 8.8, fontWeight: 700, letterSpacing: 0.4, textTransform: "uppercase", color }}>
        {"heading" in s ? s.heading : ""}
      </k.T>
    </k.V>
  );
}

function Cover({ k, m }: { k: Kit; m: DocModel }) {
  const cover = m.cover;
  if (!cover) return null;
  const size = fitTitle(cover.title, 40, 28);
  const lines = titleLines(cover.title).split("\n");
  const meta = [
    { label: "Data", value: cover.date },
    ...(cover.validity ? [{ label: "Validità", value: cover.validity }] : []),
    ...(cover.project ? [{ label: "Progetto", value: cover.project, edit: anchor(cover.id, "project") }] : []),
  ];
  return (
    <k.Page cover label="Copertina" style={{ backgroundColor: c.deep, color: c.white, fontFamily: sans }}>
      {cover.coverPhoto ? (
        <k.V style={{ position: "absolute", top: 0, left: 0, width: 595.28, height: 841.89 }}>
          <k.Img a="fade" src={cover.coverPhoto} style={{ width: 595.28, height: 841.89, objectFit: "cover" }} />
        </k.V>
      ) : null}
      <Watermark k={k} m={m} style={{ color: c.muted }} />
      <k.V blockId={cover.id ?? undefined} style={{ flexGrow: 1, paddingHorizontal: P, paddingTop: 30 }}>
        <k.V a="fade" style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Brand k={k} m={m} dark height={18} nameStyle={{ fontSize: 13, fontWeight: 700, color: c.white }} />
          <k.T style={{ fontSize: 9, color: c.white, textAlign: "right" }}>{`Proposta commerciale\nN. ${cover.number}`}</k.T>
        </k.V>
        <k.V style={{ marginTop: 72 }}>
          {lines.map((line, index) => (
            <k.T key={line} a="rise" edit={index === 0 ? anchor(cover.id, "title") : undefined} style={{ fontSize: size, fontWeight: 800, lineHeight: 0.96, letterSpacing: -1.2, color: index === lines.length - 1 ? c.neon : c.white }}>
              {line}
            </k.T>
          ))}
        </k.V>
        {cover.subtitle ? (
          <k.T edit={anchor(cover.id, "subtitle", "multiline")} style={{ fontSize: 14, color: c.white, marginTop: 14 }}>
            {cover.subtitle}
          </k.T>
        ) : null}
        {m.issuer.tagline ? <k.T edit={anchor(cover.id, "tagline")} style={{ fontSize: 11, color: c.white, marginTop: 8 }}>{m.issuer.tagline}</k.T> : null}
      </k.V>
      <k.V style={{ height: 78, paddingHorizontal: P, justifyContent: "center", backgroundColor: c.deep }}>
        <k.V style={{ flexDirection: "row" }} stack>
          {meta.map((item, index) => (
            <k.V key={item.label} style={{ flex: 1, paddingLeft: index ? 12 : 0, borderLeftWidth: index ? 0.5 : 0, borderLeftColor: c.rule }}>
              <k.T style={{ fontSize: 8.4, color: c.muted }}>{item.label}</k.T>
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
    <k.V wrap={false} style={{ marginTop: 10 }}>
      {g.rows.map((row) => (
        <k.V key={row.label} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 }}>
          <k.T style={t.small}>{row.label}</k.T>
          <k.T style={t.body}>{row.value}</k.T>
        </k.V>
      ))}
      <k.V style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: 6 }}>
        <k.T style={{ fontSize: 11, fontWeight: 700, color: c.neon }}>Totale</k.T>
        <k.T style={{ fontSize: 11, fontWeight: 700, color: c.neon }}>{g.total}</k.T>
      </k.V>
    </k.V>
  );
}

const termIcons: Record<string, string> = { payment: "payment", validity: "calendar", notes: "document", general: "document" };

function Block({ k, m, s, first, col, lime }: { k: Kit; m: DocModel; s: Section; first: boolean; col?: number; lime: boolean }): ReactElement | null {
  const inCol = col !== undefined;
  const wrap = (children: ReactElement, gap = 14, keep = false) => (
    <k.V blockId={s.id} a="rise" keep={(!inCol && keep && !mayBreak(m.print, s.id)) || undefined} breakBefore={(!inCol && m.print.fresh.has(s.id)) || undefined} style={{ marginTop: first || inCol ? 0 : gap }}>
      {children}
    </k.V>
  );
  switch (s.kind) {
    case "row":
      return wrap(<RowColumns k={k} s={s} gap={14} render={(section, width) => <Block k={k} m={m} s={section} first col={width} lime={lime} />} />, 14, true);
    case "intro":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} dark={!lime} />
          <k.V stack style={{ flexDirection: "row" }}>
            <k.T edit={anchor(s.id, "heading")} style={{ width: "58%", fontSize: 24, fontWeight: 800, lineHeight: 1.05, color: lime ? c.ink : c.white, paddingRight: 12 }}>
              {s.lead || s.heading}
            </k.T>
            <k.V style={{ flexGrow: 1, flexBasis: 0, borderLeftWidth: 0.5, borderLeftColor: lime ? c.ink : c.rule, paddingLeft: 12 }}>
              <Paras k={k} edit={anchor(s.id, "body", "multiline")} text={s.body || "Descrivi qui il progetto e gli obiettivi del cliente."} style={{ ...t.body, color: lime ? c.ink : c.white }} />
              {s.points.map((point, index) => (
                <k.T key={index} edit={anchor(s.id, `points.${s.pointIndexes[index] ?? index}`)} style={{ ...t.body, color: lime ? c.ink : c.white, marginTop: 3 }}>{`• ${point}`}</k.T>
              ))}
              {s.quote ? <k.T edit={anchor(s.id, "quote", "multiline")} style={{ ...t.body, color: lime ? c.ink : c.white, marginTop: 8 }}>{`“${s.quote}”`}</k.T> : null}
            </k.V>
          </k.V>
          {m.cover?.interiorPhoto ? (
            <k.V style={{ marginTop: 14, height: 120, borderRadius: 18, overflow: "hidden" }}>
              <k.Img src={m.cover.interiorPhoto} alt="" style={{ width: 530, height: 120, objectFit: "cover" }} />
            </k.V>
          ) : (
            <k.V style={{ marginTop: 14, height: 88, backgroundColor: c.ink, borderTopLeftRadius: 80 }} />
          )}
        </k.V>,
      );
    case "text":
      return wrap(
        <k.V>
          {s.heading ? <SectionHead k={k} s={s} dark={!lime} /> : null}
          <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.body, color: lime ? c.ink : c.white }} />
        </k.V>,
      );
    case "image":
      return s.src ? (
        <k.V blockId={s.id} style={{ marginTop: inCol ? 0 : 12 }} wrap={false}>
          <k.Img src={s.src} alt={s.alt} style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 12 }} />
        </k.V>
      ) : null;
    case "highlights":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} dark={!lime} />
          {s.items.map((item) => (
            <k.T key={item.id} style={{ ...t.body, color: lime ? c.ink : c.white, marginBottom: 4 }}>{`${item.title}: ${item.body}`}</k.T>
          ))}
        </k.V>,
      );
    case "services":
    case "options": {
      const options = s.kind === "options";
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} dark={!lime} />
          {options && s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ ...t.small, color: lime ? c.ink : c.muted, marginBottom: 8 }} /> : null}
          <LineTable
            k={k}
            blockId={s.id}
            rows={s.rows}
            columns={options ? optionsColumns(m, [28, 50, 22]) : servicesColumns(m, [22, 36, 8, 13, 8, 13])}
            head={{ paddingBottom: 6, borderBottomWidth: 0.4, borderBottomColor: c.rule }}
            headText={{ fontSize: 8.8, fontWeight: 700, color: lime ? c.ink : c.white }}
            rowStyle={{ paddingVertical: 7, borderBottomWidth: 0.3, borderBottomColor: c.rule }}
            nameCell={{ fontSize: 9.2, fontWeight: 700, color: lime ? c.ink : c.white }}
            cell={{ fontSize: 9, color: lime ? c.ink : c.muted }}
            empty={t.small}
          />
        </k.V>,
      );
    }
    case "summary": {
      const one = s.groups.find((group) => group.key === "oneTime") ?? s.groups[0];
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} dark />
          <k.V wrap={false} style={{ backgroundColor: c.neon, borderRadius: 22, paddingVertical: 16, paddingHorizontal: 18 }}>
            <k.T style={{ fontSize: 11, fontWeight: 700, color: c.ink }}>{one ? `Totale progetto (${one.caption})` : "Totale progetto"}</k.T>
            {one ? <k.Amount a="fade" cents={one.totalCents} text={one.total} format={euro} style={{ fontSize: 32, fontWeight: 800, color: c.ink, marginTop: 4 }} /> : null}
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
          <SectionHead k={k} s={s} dark={!lime} />
          <k.V style={{ height: 18 }}>
            <k.V style={{ position: "absolute", top: 8, left: `${50 / s.steps.length}%`, right: `${50 / s.steps.length}%`, borderTopWidth: 0.7, borderTopColor: c.white }} />
            <k.V style={{ flexDirection: "row" }}>
              {s.steps.map((step, index) => {
                const last = index === s.steps.length - 1;
                const firstNode = index === 0;
                return (
                  <k.V key={step.id} style={{ flex: 1, alignItems: "center" }}>
                    <k.V style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: firstNode || last ? c.neon : "transparent", borderWidth: 1, borderColor: firstNode || last ? c.neon : c.white, alignItems: "center", justifyContent: "center" }}>
                      {firstNode ? <k.T style={{ fontSize: 8, color: c.ink }}>✓</k.T> : null}
                    </k.V>
                  </k.V>
                );
              })}
            </k.V>
          </k.V>
          <k.V style={{ flexDirection: "row", marginTop: 8 }} stack>
            {s.steps.map((step) => (
              <k.V key={step.id} style={{ flex: 1, paddingRight: 4 }}>
                <k.T edit={anchor(s.id, `steps.${step.id}.label`)} style={{ fontSize: 8.6, fontWeight: 700, color: lime ? c.ink : c.white }}>{step.label}</k.T>
                <k.T edit={anchor(s.id, `steps.${step.id}.title`)} style={{ ...t.small, color: lime ? c.ink : c.muted }}>{step.title}</k.T>
              </k.V>
            ))}
          </k.V>
        </k.V>,
      );
    case "terms":
      return wrap(
        <k.V>
          <SectionHead k={k} s={s} dark />
          <k.V style={{ flexDirection: inCol ? "column" : "row" }} stack>
            {s.columns.map((column, index) => (
              <k.V key={column.key} style={inCol ? { marginTop: index ? 8 : 0 } : { flex: 1, paddingLeft: index ? 10 : 0, borderLeftWidth: index ? 0.4 : 0, borderLeftColor: c.rule, marginLeft: index ? 8 : 0 }}>
                <Icon k={k} name={termIcons[column.key] ?? "document"} size={15} color={c.neon} />
                <k.T style={{ fontSize: 9.4, fontWeight: 700, color: c.white, marginTop: 5 }}>{column.title}</k.T>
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
        <k.V hover="box" blockId={m.acceptance?.invite ? "firma-invito" : undefined} style={{ backgroundColor: c.neon, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 18 }}>
          <k.V style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <k.T edit={anchor(s.id, "heading")} style={{ fontSize: 9.2, fontWeight: 800, color: c.ink, textTransform: "uppercase" }}>{s.heading}</k.T>
            <k.T style={{ fontSize: 16, color: c.ink }}>↗</k.T>
          </k.V>
          {s.body ? <Paras k={k} text={s.body} edit={anchor(s.id, "body", "multiline")} style={{ fontSize: 9, color: c.ink, marginTop: 8 }} /> : null}
          <k.V style={{ flexDirection: "row", marginTop: 18 }}>
            {(["Data", "Firma"] as const).map((label, index) => (
              <k.V key={label} style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", marginLeft: index ? 22 : 0 }}>
                <k.T style={{ fontSize: 9.2, color: c.ink, marginRight: 8 }}>{label}</k.T>
                <AcceptanceValue k={k} m={m} field={label === "Data" ? "date" : "firma"} color={c.ink} lineStyle={{ flexGrow: 1, borderBottomWidth: 0.8, borderBottomColor: c.ink }} />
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
          <SectionHead k={k} s={s} dark={!lime} />
          <ChartBody k={k} m={m} s={s} theme={neonChart()} width={col} />
        </k.V>,
        14,
        true,
      );
    default:
      return null;
  }
}

function neonChart(): ChartTheme {
  return {
    page: c.ink,
    ink: c.white,
    soft: c.muted,
    muted: c.muted,
    rule: c.rule,
    track: "#2A2A2A",
    palette: [c.neon, c.white, "#B6F56A", c.muted, c.rule],
    ...chartType(sans, c.white, c.muted),
    radius: 8,
  };
}

export function renderNeon(k: Kit, m: DocModel): ReactElement[] {
  const pages: ReactElement[] = [];
  if (m.cover) pages.push(<Cover key="cover" k={k} m={m} />);
  m.pages.forEach((sections, index) => {
    const lime = index === 0;
    pages.push(
      <k.Page key={`p${index}`} label={`Pagina ${index + 2}`} style={{ backgroundColor: lime ? c.neon : c.ink, color: lime ? c.ink : c.white, fontFamily: sans, paddingHorizontal: P, paddingTop: 26, paddingBottom: 26 }}>
        <Watermark k={k} m={m} style={{ color: lime ? c.ink : c.muted }} />
        <k.V fixed style={{ marginBottom: 12, flexDirection: "row", justifyContent: "space-between" }}>
          <k.T style={{ fontSize: 9, fontWeight: 700, color: lime ? c.ink : c.white }}>{m.issuer.display}</k.T>
          <k.PageNo style={{ fontSize: 9, color: lime ? c.ink : c.white }} format={(page, total) => `${pad(page)} / ${pad(total)}`} />
        </k.V>
        {sections.map((section, position) => (
          <Block key={section.id} k={k} m={m} s={section} first={position === 0} lime={lime} />
        ))}
      </k.Page>,
    );
  });
  return pages;
}

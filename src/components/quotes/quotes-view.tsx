"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Copy, Download, Eye, FileText, Link2, Plus, SquarePen, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { BulkBar, SelectBox } from "@/components/data/bulk-bar";
import { FilterTabs, Pagination, SearchBox, useHref } from "@/components/data/controls";
import { DensityToggle, useTableDensity } from "@/components/data/table-density";
import { FROM_BOTTOM, FROM_LEFT, useCardMotion } from "@/components/motion/card-motion";
import { useMoving, useSectionTransition } from "@/components/motion/section-transition";
import { cn } from "@/lib/cn";
import { ActionMenu } from "@/components/data/menu";
import { useAction } from "@/components/data/use-action";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlays";
import { IllustratedEmpty } from "@/components/ui/illustrated-empty";
import { PageHeader, StatusBadge } from "@/components/ui/status";
import { messages } from "@/i18n/it";
import { formatEuro } from "@/domain/money";
import { quoteStatusLabel, quoteStatusTone, type QuoteFilter } from "@/domain/quote-status";
import { deleteDraftQuotesAction, deleteQuoteAction, duplicateQuoteAction, revealQuotePublicUrlAction } from "@/server/actions/quotes";
import type { QuoteList, QuoteRow, QuoteSort } from "@/server/quotes";
import { HoldDelete } from "@/components/ui/destructive";
import { QuickDraftButton } from "@/components/quotes/quick-draft-button";

const dateFormat = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Rome" });

export function QuoteAmount({ row }: { row: Pick<QuoteRow, "totalCents" | "recurringCents"> }) {
  return (
    <>
      {formatEuro(row.totalCents)}
      {row.recurringCents > 0 ? <span className="muted small block">+ {formatEuro(row.recurringCents)} ricorrenti</span> : null}
    </>
  );
}

function sortState(sort: QuoteSort, column: "client" | "status" | "updated" | "total"): "ascending" | "descending" | "none" {
  if (column === "updated") return sort === "updated" ? "descending" : sort === "-updated" ? "ascending" : "none";
  if (column === "total") return sort === "total" ? "descending" : sort === "-total" ? "ascending" : "none";
  if (column === "status") return sort === "status" ? "ascending" : sort === "-status" ? "descending" : "none";
  return sort === "client" ? "ascending" : sort === "-client" ? "descending" : "none";
}

function nextSort(sort: QuoteSort, column: "client" | "status" | "updated" | "total"): string | null {
  if (column === "updated") return sort === "updated" ? "-updated" : null;
  if (column === "total") return sort === "total" ? "-total" : "total";
  if (column === "status") return sort === "status" ? "-status" : "status";
  return sort === "client" ? "-client" : "client";
}

function SortHead({
  label,
  column,
  sort,
  numeric,
}: {
  label: string;
  column: "client" | "status" | "updated" | "total";
  sort: QuoteSort;
  numeric?: boolean;
}) {
  const href = useHref();
  const state = sortState(sort, column);
  const next = nextSort(sort, column);
  return (
    <span className={cn(numeric && "num", state !== "none" && "is-sorted")}>
      <Link className="quote-sort" href={href({ sort: next, page: null })} scroll={false} replace>
        {label}
        {state === "descending" ? <ArrowDown size={13} aria-hidden="true" /> : state === "ascending" ? <ArrowUp size={13} aria-hidden="true" /> : null}
      </Link>
    </span>
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function downloadPdf(quoteId: string) {
  const link = document.createElement("a");
  link.href = `/api/quotes/${quoteId}/pdf?download=1`;
  link.download = "";
  document.body.append(link);
  link.click();
  link.remove();
}

export function QuotesView({ list, filter, sort, canWrite }: { list: QuoteList; filter: QuoteFilter; sort: QuoteSort; canWrite: boolean }) {
  const router = useRouter();
  const { run, pending } = useAction();
  const [confirming, setConfirming] = useState<QuoteRow | null>(null);
  const [checked, setChecked] = useState<string[]>([]);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [density] = useTableDensity();
  const hasAny = list.workspaceTotal > 0;
  const visibleIds = list.items.map((row) => row.id);
  const selection = checked.filter((id) => visibleIds.includes(id));
  const selectedRows = list.items.filter((row) => selection.includes(row.id));
  const draftSelection = selectedRows.filter((row) => row.status === "draft");
  const allChecked = visibleIds.length > 0 && selection.length === visibleIds.length;
  const someChecked = selection.length > 0 && !allChecked;
  const toggle = (id: string) => setChecked((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));
  // Build up: title fades, toolbar from the left, list from below.
  const m = useCardMotion();
  const { visit, leaving } = useSectionTransition();
  const { moving, settle } = useMoving();

  async function copyPublicLink(row: QuoteRow) {
    if (!row.hasPublicLink) {
      toast.error("Questo preventivo non ha ancora un link pubblico.");
      return;
    }
    const result = await revealQuotePublicUrlAction(row.id);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    const copied = await copyText(result.value.url);
    if (copied) toast.success("Link pubblico copiato.");
    else toast.error("Non è stato possibile copiare il link.");
  }

  return (
    <motion.div
      key={visit}
      className={cn("stack qv-page", leaving && "is-leaving", moving && "is-moving")}
      variants={m.grid}
      initial="hidden"
      animate={leaving ? "exit" : "show"}
      onAnimationComplete={settle}
    >
      <motion.div {...m.head(leaving)}>
      <PageHeader
        title="Preventivi"
        subtitle="Crea, gestisci e monitora tutte le tue proposte."
        action={
          canWrite ? (
            <div className="header-actions">
              <QuickDraftButton className={hasAny ? undefined : "hide-on-narrow"} />
              <Link className={`btn btn-primary${hasAny ? "" : " hide-on-narrow"}`} href="/app/quotes/new">
                <Plus size={16} aria-hidden="true" /> Nuovo preventivo
              </Link>
            </div>
          ) : undefined
        }
      />
      </motion.div>
      <motion.div className="card toolbar" variants={m.item} custom={FROM_LEFT}>
        <FilterTabs
          label="Filtra per stato"
          param="status"
          current={filter}
          options={[
            { value: "all", label: "Tutti", count: list.counts.all },
            { value: "draft", label: "Bozze", count: list.counts.draft },
            { value: "pending", label: "Inviati", count: list.counts.pending },
            { value: "accepted", label: "Accettati", count: list.counts.accepted },
            { value: "rejected", label: "Rifiutati", count: list.counts.rejected },
            { value: "expired", label: "Scaduti", count: list.counts.expired },
          ]}
        />
        <div className="toolbar-end">
          <DensityToggle />
          <SearchBox label="Cerca preventivi" placeholder="Cerca per titolo, numero o cliente" />
        </div>
      </motion.div>
      <motion.section className="card list-pane quotes-list" aria-label="Elenco preventivi" variants={m.item} custom={FROM_BOTTOM} data-density={density}>
        {selection.length > 0 ? (
          <BulkBar count={selection.length} singular="selezionato" plural="selezionati" onClear={() => setChecked([])}>
            <Button variant="secondary" disabled={!canWrite || draftSelection.length === 0} onClick={() => setBulkOpen(true)}>
              <Trash2 size={16} aria-hidden="true" /> Elimina bozze
            </Button>
          </BulkBar>
        ) : null}
        {list.items.length === 0 ? (
          hasAny ? (
            <div className="list-empty">
              <FileText size={22} aria-hidden="true" />
              <p>Nessun preventivo corrisponde a ricerca e filtri.</p>
              <Link className="btn btn-secondary" href="/app/quotes" replace>
                Azzera filtri
              </Link>
            </div>
          ) : (
            <IllustratedEmpty
              scene="first-quote"
              title={messages.quotes.firstTitle}
              body={messages.quotes.firstBody}
              float
              action={
                canWrite ? (
                  <Link className="btn btn-primary" href="/app/quotes/new">
                    <Plus size={16} aria-hidden="true" /> {messages.quotes.action}
                  </Link>
                ) : undefined
              }
            />
          )
        ) : (
          <div className="quote-table">
            <div className="quote-head">
              <span className="quote-check">
                <SelectBox
                  label="Seleziona tutti i preventivi della pagina"
                  checked={allChecked}
                  indeterminate={someChecked}
                  onChange={() => setChecked(allChecked ? [] : visibleIds)}
                />
              </span>
              <span>Preventivo</span>
              <SortHead label="Cliente" column="client" sort={sort} />
              <SortHead label="Stato" column="status" sort={sort} />
              <SortHead label="Aggiornato" column="updated" sort={sort} />
              <SortHead label="Totale" column="total" sort={sort} numeric />
              <span />
            </div>
            <ul className="quote-rows" aria-label="Preventivi">
              {list.items.map((row) => (
                <li key={row.id} className={cn("quote-row", selection.includes(row.id) && "is-checked")}>
                  <span className="quote-check">
                    <SelectBox label={`Seleziona ${row.title}`} checked={selection.includes(row.id)} onChange={() => toggle(row.id)} />
                  </span>
                  <Link href={`/app/quotes/${row.id}`} className="quote-main">
                    <span className="quote-icon" aria-hidden="true">
                      <FileText size={16} />
                    </span>
                    <span>
                      <strong className="clamp-1">{row.title}</strong>
                      <span className="muted small block">
                        {row.number ?? "Senza numero"}
                        {row.versionCount > 0 ? ` · ${row.versionCount} ${row.versionCount === 1 ? "versione" : "versioni"}` : ""}
                      </span>
                    </span>
                  </Link>
                  <span className="quote-client clamp-1">{row.clientName ?? <span className="muted">Nessun cliente</span>}</span>
                  <span className="quote-status">
                    <StatusBadge tone={quoteStatusTone[row.status]}>{quoteStatusLabel[row.status]}</StatusBadge>
                  </span>
                  <span className="muted small quote-updated">{dateFormat.format(row.updatedAt)}</span>
                  <span className="num quote-total">
                    <QuoteAmount row={row} />
                  </span>
                  <span className="row-actions">
                    <span className="quote-quick">
                      <button
                        type="button"
                        className="icon-btn"
                        title={row.hasPublicLink ? "Copia link pubblico" : "Nessun link pubblico"}
                        aria-label={`Copia link pubblico di ${row.title}`}
                        onClick={() => void copyPublicLink(row)}
                      >
                        <Link2 size={15} aria-hidden="true" />
                      </button>
                      <a
                        className="icon-btn"
                        href={`/api/quotes/${row.id}/pdf?download=1`}
                        download
                        title="Scarica PDF"
                        aria-label={`Scarica PDF di ${row.title}`}
                      >
                        <Download size={15} aria-hidden="true" />
                      </a>
                      <Link className="icon-btn" href={`/app/quotes/${row.id}/preview`} title="Anteprima" aria-label={`Anteprima di ${row.title}`}>
                        <Eye size={15} aria-hidden="true" />
                      </Link>
                    </span>
                    <ActionMenu
                      label={`Azioni per ${row.title}`}
                      items={[
                        { label: "Apri nell'editor", icon: <SquarePen size={16} aria-hidden="true" />, onSelect: () => router.push(`/app/quotes/${row.id}`) },
                        {
                          label: "Copia link pubblico",
                          icon: <Link2 size={16} aria-hidden="true" />,
                          onSelect: () => void copyPublicLink(row),
                          disabledReason: row.hasPublicLink ? undefined : "Invia il preventivo per creare il link pubblico.",
                        },
                        {
                          label: "Scarica PDF",
                          icon: <Download size={16} aria-hidden="true" />,
                          onSelect: () => downloadPdf(row.id),
                        },
                        {
                          label: "Anteprima",
                          icon: <Eye size={16} aria-hidden="true" />,
                          onSelect: () => router.push(`/app/quotes/${row.id}/preview`),
                        },
                        {
                          label: "Duplica",
                          icon: <Copy size={16} aria-hidden="true" />,
                          onSelect: () => run(() => duplicateQuoteAction(row.id), (value) => router.push(`/app/quotes/${value.id}`)),
                          disabledReason: canWrite ? undefined : "Il tuo ruolo permette solo la consultazione.",
                        },
                        {
                          label: "Elimina",
                          icon: <Trash2 size={16} aria-hidden="true" />,
                          danger: true,
                          onSelect: () => setConfirming(row),
                        },
                      ]}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Pagination page={list.page} pageSize={list.pageSize} total={list.total} noun="preventivi" />
      </motion.section>
      <Dialog open={bulkOpen} title="Eliminare le bozze selezionate?" onClose={() => setBulkOpen(false)}>
        <p>
          {draftSelection.length === 1
            ? "La bozza selezionata sparirà per sempre dall'elenco."
            : `${draftSelection.length} bozze selezionate spariranno per sempre dall'elenco.`}
          {selectedRows.length > draftSelection.length
            ? " I preventivi inviati o accettati restano protetti e non verranno eliminati."
            : " Il numero non verrà riutilizzato."}
        </p>
        <div className="dialog-actions">
          <Button variant="secondary" onClick={() => setBulkOpen(false)} autoFocus>
            Annulla
          </Button>
          <HoldDelete
            disabled={pending || draftSelection.length === 0}
            onHold={() => {
              run(() => deleteDraftQuotesAction(draftSelection.map((row) => row.id)), () => {
                setBulkOpen(false);
                setChecked([]);
              });
            }}
          />
        </div>
      </Dialog>
      <Dialog open={confirming !== null} title="Eliminare il preventivo?" onClose={() => setConfirming(null)}>
        <p>
          {confirming?.number ?? "Il preventivo"} sparirà per sempre dall&apos;elenco e dallo storico del cliente. Il numero non verrà riutilizzato.
        </p>
        <div className="dialog-actions">
          <Button variant="secondary" onClick={() => setConfirming(null)} autoFocus>
            Annulla
          </Button>
          <HoldDelete
            disabled={pending}
            onHold={() => {
              const target = confirming;
              if (target) run(() => deleteQuoteAction(target.id), () => setConfirming(null));
            }}
          />
        </div>
      </Dialog>
    </motion.div>
  );
}

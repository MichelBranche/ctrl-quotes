"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CircleHelp,
  FilePlus,
  FileText,
  Layers,
  LayoutGrid,
  Search,
  Settings,
  UserPlus,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { createQuickDraftAction } from "@/server/actions/quotes";
import type { WorkspaceSearch } from "@/server/search";

type PaletteItem = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  href?: string;
  run?: () => void;
  icon: typeof Search;
};

const emptySearch: WorkspaceSearch = { quotes: [], clients: [], catalog: [] };

function useAppleShortcut(): boolean {
  return useSyncExternalStore(
    () => () => undefined,
    () => /Mac|iPhone|iPad|iPod/.test(navigator.platform) || navigator.userAgent.includes("Mac"),
    () => false,
  );
}

export function CommandPalette({ canWrite }: { canWrite: boolean }) {
  const router = useRouter();
  const apple = useAppleShortcut();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [results, setResults] = useState<WorkspaceSearch>(emptySearch);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    setOpen(false);
  }, []);

  const openPalette = useCallback(() => {
    setQuery("");
    setDebounced("");
    setResults(emptySearch);
    setError(null);
    setActive(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      queueMicrotask(() => inputRef.current?.focus());
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!dialog.open) return;
      const bounds = dialog.getBoundingClientRect();
      const outside =
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom;
      if (outside) dialog.close();
    };
    dialog.addEventListener("pointerdown", onPointerDown);
    return () => dialog.removeEventListener("pointerdown", onPointerDown);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      if (open) close();
      else openPalette();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, openPalette]);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebounced(query.trim()), 180);
    return () => window.clearTimeout(handle);
  }, [query]);

  useEffect(() => {
    if (!open || !debounced) return;
    const controller = new AbortController();
    queueMicrotask(() => {
      setLoading(true);
      setError(null);
    });
    void fetch(`/api/search?q=${encodeURIComponent(debounced)}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("search");
        return (await response.json()) as WorkspaceSearch;
      })
      .then((value) => {
        setResults(value);
        setActive(0);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError("Ricerca non riuscita. Riprova.");
        setResults(emptySearch);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [debounced, open]);

  const actions = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [];
    if (canWrite) {
      items.push(
        { id: "new-quote", group: "Azioni rapide", label: "Nuovo preventivo", href: "/app/quotes/new", icon: FilePlus },
        {
          id: "quick-draft",
          group: "Azioni rapide",
          label: "Bozza veloce",
          hint: "Apre l'editor con i default",
          icon: Zap,
          run: () => {
            void createQuickDraftAction({}).then((result) => {
              if (result.ok) router.push(`/app/quotes/${result.value.id}`);
              else router.push("/app/quotes/new");
            });
          },
        },
        { id: "new-client", group: "Azioni rapide", label: "Nuovo cliente", href: "/app/clients?nuovo=1", icon: UserPlus },
      );
    }
    items.push(
      { id: "catalog", group: "Azioni rapide", label: "Catalogo servizi", href: "/app/catalog", icon: Layers },
      { id: "templates", group: "Azioni rapide", label: "Libreria template", href: "/app/templates", icon: LayoutGrid },
      { id: "settings", group: "Azioni rapide", label: "Impostazioni", href: "/app/settings", icon: Settings },
      { id: "help", group: "Azioni rapide", label: "Aiuto e supporto", href: "/app/help", icon: CircleHelp },
    );
    const needle = query.trim().toLowerCase();
    return needle ? items.filter((item) => item.label.toLowerCase().includes(needle)) : items;
  }, [canWrite, query, router]);

  const visibleResults = debounced ? results : emptySearch;
  const hits = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [];
    for (const quote of visibleResults.quotes) {
      items.push({
        id: `quote-${quote.id}`,
        group: "Preventivi",
        label: quote.title,
        hint: [quote.number, quote.clientName].filter(Boolean).join(" · "),
        href: `/app/quotes/${quote.id}`,
        icon: FileText,
      });
    }
    for (const client of visibleResults.clients) {
      items.push({
        id: `client-${client.id}`,
        group: "Clienti",
        label: client.name,
        hint: client.email ?? (client.kind === "azienda" ? "Azienda" : "Privato"),
        href: `/app/clients?id=${encodeURIComponent(client.id)}`,
        icon: Users,
      });
    }
    for (const item of visibleResults.catalog) {
      items.push({
        id: `catalog-${item.id}`,
        group: "Catalogo",
        label: item.name,
        hint: item.description ?? undefined,
        href: `/app/catalog?id=${encodeURIComponent(item.id)}`,
        icon: Layers,
      });
    }
    return items;
  }, [visibleResults]);

  const items = useMemo(() => [...actions, ...hits], [actions, hits]);
  const activeItem = items[Math.min(active, Math.max(items.length - 1, 0))];

  const activate = (item: PaletteItem | undefined) => {
    if (!item) return;
    close();
    if (item.run) item.run();
    else if (item.href) router.push(item.href);
  };

  const onDialogKey = (event: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => (items.length === 0 ? 0 : (value + 1) % items.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => (items.length === 0 ? 0 : (value - 1 + items.length) % items.length));
    } else if (event.key === "Enter") {
      event.preventDefault();
      activate(activeItem);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  let lastGroup = "";

  return (
    <>
      <button
        type="button"
        className="tb-search tb-search-trigger"
        onClick={openPalette}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Cerca preventivi, clienti, servizi… ${apple ? "⌘K" : "Ctrl K"}`}
      >
        <Search size={16} aria-hidden="true" />
        <span className="tb-search-placeholder">Cerca preventivi, clienti, servizi…</span>
        <kbd className="tb-search-kbd">{apple ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      <dialog
        ref={dialogRef}
        className="cmdk"
        aria-labelledby={titleId}
        closedby="any"
        onClose={() => setOpen(false)}
        onKeyDown={onDialogKey}
      >
        <div className="cmdk-panel">
          <h1 id={titleId} className="visually-hidden">
            Cerca nel workspace
          </h1>
          <div className="cmdk-search">
            <Search size={18} aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeItem ? `${listId}-${activeItem.id}` : undefined}
              placeholder="Cerca o vai a…"
              value={query}
              maxLength={100}
              autoComplete="off"
              autoFocus
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
            />
            <kbd className="cmdk-esc">Esc</kbd>
          </div>
          <div className="cmdk-body" id={listId} role="listbox" aria-label="Risultati">
            {loading && debounced ? <p className="cmdk-status">Ricerca in corso…</p> : null}
            {error && debounced ? (
              <p className="cmdk-status" role="alert">
                {error}
              </p>
            ) : null}
            {!loading && !error && items.length === 0 ? (
              <p className="cmdk-status">{query.trim() ? `Nessun risultato per «${query.trim()}».` : "Nessuna azione disponibile."}</p>
            ) : null}
            {!loading && !error && items.length > 0 && debounced && hits.length === 0 ? (
              <p className="cmdk-status">Nessun preventivo, cliente o servizio per «{debounced}».</p>
            ) : null}
            {items.map((item, index) => {
              const Icon = item.icon;
              const showGroup = item.group !== lastGroup;
              lastGroup = item.group;
              return (
                <div key={item.id}>
                  {showGroup ? <p className="cmdk-group">{item.group}</p> : null}
                  <button
                    type="button"
                    id={`${listId}-${item.id}`}
                    role="option"
                    aria-selected={index === active}
                    className={cn("cmdk-item", index === active && "is-active")}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => activate(item)}
                  >
                    <span className="cmdk-ico">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <span className="cmdk-copy">
                      <strong>{item.label}</strong>
                      {item.hint ? <span>{item.hint}</span> : null}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </dialog>
    </>
  );
}

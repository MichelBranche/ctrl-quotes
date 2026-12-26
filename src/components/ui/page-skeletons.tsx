import { Skeleton } from "@/components/ui/status";

export function ShellFallback() {
  return (
    <div className="shell" aria-busy="true" aria-live="polite">
      <span className="visually-hidden">Caricamento del workspace</span>
      <aside className="sidebar sidebar-desktop" aria-hidden="true">
        <div className="sb-brand">
          <span className="skeleton-block" style={{ width: 126, height: 28 }} />
        </div>
        <div className="sk-nav">
          {Array.from({ length: 8 }, (_, index) => (
            <span key={index} className="skeleton-block sk-nav-item" />
          ))}
        </div>
        <div className="sb-foot">
          <span className="skeleton-block" style={{ height: 120, borderRadius: 20 }} />
          <span className="skeleton-block" style={{ height: 44, borderRadius: 14 }} />
        </div>
      </aside>
      <div className="main-col">
        <header className="topbar" aria-hidden="true">
          <span className="skeleton-block" style={{ width: 300, height: 42, borderRadius: 999 }} />
          <span className="skeleton-block" style={{ width: 42, height: 42, borderRadius: 999, marginLeft: "auto" }} />
          <span className="skeleton-block" style={{ width: 42, height: 42, borderRadius: 999 }} />
        </header>
        <div className="page">
          <OverviewSkeleton />
        </div>
      </div>
    </div>
  );
}

export function OverviewSkeleton() {
  return (
    <div className="ov" aria-busy="true">
      <div className="ov-head">
        <Skeleton width="42%" />
        <span className="skeleton" style={{ width: "58%", marginTop: 10 }} />
      </div>
      <div className="ov-row-top">
        <span className="skeleton-block" style={{ minHeight: 220, borderRadius: 20 }} />
        <span className="skeleton-block" style={{ minHeight: 220, borderRadius: 20 }} />
      </div>
      <div className="ov-kpis">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="card ov-kpi">
            <span className="skeleton-block" style={{ width: 48, height: 48, borderRadius: 14 }} />
            <div style={{ flex: 1 }}>
              <Skeleton width="46%" />
              <span className="skeleton" style={{ width: "32%", height: 22, marginTop: 10 }} />
              <span className="skeleton" style={{ width: "70%", marginTop: 8 }} />
            </div>
          </div>
        ))}
      </div>
      <div className="ov-row-bottom">
        <div className="card ov-quotes">
          <Skeleton width="36%" />
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="skeleton-block" style={{ height: 44, marginTop: 10 }} />
          ))}
        </div>
        <span className="skeleton-block" style={{ minHeight: 280, borderRadius: 20 }} />
      </div>
    </div>
  );
}

import { useEffect } from "react";
import { AlertCircle, Inbox } from "lucide-react";

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="df-page-heading">
      <div>
        {eyebrow && <p className="df-eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="df-page-description">{description}</p>}
      </div>
      {action && <div className="df-page-heading-action">{action}</div>}
    </div>
  );
}

export function MetricCard({ icon: Icon, label, value, detail }) {
  return (
    <article className="df-metric-card">
      <span className="df-metric-icon" aria-hidden="true">
        <Icon size={19} />
      </span>
      <div className="df-metric-copy">
        <p>{label}</p>
        <strong>{value}</strong>
        {detail && <small>{detail}</small>}
      </div>
    </article>
  );
}

export function StatePanel({ title, description, action, tone = "empty" }) {
  const Icon = tone === "error" ? AlertCircle : Inbox;
  return (
    <div className={`df-state-panel ${tone}`}>
      <span className="df-state-icon" aria-hidden="true"><Icon size={22} /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action && <div className="df-state-action">{action}</div>}
    </div>
  );
}

export function MessageBanner({ children, tone = "error" }) {
  if (!children) return null;
  return <div className={`df-message ${tone}`} role={tone === "error" ? "alert" : "status"}>{children}</div>;
}

export function PageDialog({ title, description, onClose, children, size = "normal" }) {
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div
      className="df-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className={`df-dialog ${size === "wide" ? "wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby="df-dialog-title">
        <header className="df-dialog-header">
          <div>
            <h2 id="df-dialog-title">{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button className="df-icon-button" type="button" aria-label="Close dialog" onClick={onClose}>×</button>
        </header>
        {children}
      </section>
    </div>
  );
}

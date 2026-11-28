import { useState } from 'react';
import type { Report } from '@/lib/types';
import { levelFor } from '@/lib/scoring';
import { LEVEL_TEXT, isTrust, severity, verdict } from '@/lib/ui/present';
import { ChevronIcon, CloseIcon, ExternalIcon, EyeOffIcon, ShieldAlertIcon } from '@/lib/ui/icons';

interface Props {
  report: Report;
  onClose: () => void;
  onIgnore: () => void;
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="as-meter">
      <div className="as-meter-head">
        <span>{label}</span>
        <b>{value}</b>
      </div>
      <div className="as-meter-track">
        <div className={`as-meter-fill as-fill-${levelFor(value)}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function Banner({ report, onClose, onIgnore }: Props) {
  const [expanded, setExpanded] = useState(false);
  // La carte explique pourquoi le site est suspect : les indices de confiance restent dans le popup.
  const suspicious = report.signals.filter((s) => !isTrust(s));
  const reasons = expanded ? suspicious : suspicious.slice(0, 3);
  const hidden = suspicious.length - 3;
  const level = LEVEL_TEXT[report.level];

  return (
    <div className={`as-card as-${report.level}`} role="alert" aria-live="polite">
      <header className="as-head">
        <div className="as-badge">
          <ShieldAlertIcon size={20} />
        </div>
        <div className="as-head-text">
          <span className="as-eyebrow">Anti-Scam · {level.short}</span>
          <strong className="as-title">{level.title}</strong>
        </div>
        <button className="as-icon-btn" onClick={onClose} aria-label="Fermer" title="Fermer">
          <CloseIcon size={16} />
        </button>
      </header>

      <p className="as-verdict">{verdict(report.scamScore, report.dropshipScore, report.level)}</p>

      <div className="as-meters">
        <Meter label="Arnaque" value={report.scamScore} />
        <Meter label="Dropshipping" value={report.dropshipScore} />
      </div>

      <ul className={`as-reasons ${expanded ? 'as-scroll' : ''}`}>
        {reasons.map((s) => (
          <li key={s.id}>
            <span className={`as-dot as-dot-${severity(s)}`} />
            <span className="as-reason-text">
              {s.label}
              {s.detail && <span className="as-detail">{s.detail}</span>}
            </span>
          </li>
        ))}
      </ul>

      {hidden > 0 && (
        <button className={`as-more ${expanded ? 'as-open' : ''}`} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Réduire' : `Voir les ${hidden} autres indices`}
          <ChevronIcon size={14} />
        </button>
      )}

      <footer className="as-foot">
        {report.comparison?.searchUrl && (
          <a className="as-btn as-btn-primary" href={report.comparison.searchUrl} target="_blank" rel="noreferrer">
            Comparer sur AliExpress
            <ExternalIcon size={14} />
          </a>
        )}
        <button className="as-btn as-btn-ghost" onClick={onIgnore}>
          <EyeOffIcon size={14} />
          Ignorer ce site
        </button>
      </footer>
    </div>
  );
}

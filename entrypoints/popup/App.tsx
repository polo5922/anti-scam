import { useEffect, useState, type ReactNode } from 'react';
import { browser } from 'wxt/browser';
import type { Report, Settings } from '@/lib/types';
import { sendMessage } from '@/lib/messaging';
import { levelFor } from '@/lib/scoring';
import { addToWhitelist, removeFromWhitelist, settingsItem, whitelistItem } from '@/lib/storage';
import { isListed, isTrustedHost } from '@/lib/trustedSites';
import { MAX_PLAUSIBLE_RATIO, comparisonLinks } from '@/lib/detectors/priceCompare';
import { LEVEL_TEXT, formatPrice, isTrust, severity, verdict } from '@/lib/ui/present';
import { ScoreRing } from '@/lib/ui/ScoreRing';
import {
  BackIcon, ExternalIcon, EyeOffIcon, GearIcon, ShieldAlertIcon, ShieldCheckIcon, ShieldIcon, TagIcon, TrashIcon,
} from '@/lib/ui/icons';

type View = 'report' | 'settings';

export function App() {
  const [view, setView] = useState<View>('report');
  const [hostname, setHostname] = useState<string>();
  const [report, setReport] = useState<Report | null>(null);
  const [settings, setSettings] = useState<Settings>();
  const [whitelist, setWhitelist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      if (tab?.url && /^https?:/.test(tab.url)) setHostname(new URL(tab.url).hostname);
      if (tab?.id != null) setReport(await sendMessage({ type: 'getReport', tabId: tab.id }));
      setSettings(await settingsItem.getValue());
      setWhitelist(await whitelistItem.getValue());
      setLoading(false);
    })();
    return whitelistItem.watch((v) => setWhitelist(v));
  }, []);

  const updateSettings = async (patch: Partial<Settings>) => {
    const next = { ...settings!, ...patch };
    setSettings(next);
    await settingsItem.setValue(next);
  };

  return (
    <main>
      <header className="top">
        {view === 'settings' ? (
          <button className="icon-btn" onClick={() => setView('report')} aria-label="Retour">
            <BackIcon size={18} />
          </button>
        ) : (
          <div className="logo">
            <ShieldIcon size={18} />
          </div>
        )}
        <div className="top-text">
          <h1>{view === 'settings' ? 'Réglages' : 'Anti-Scam'}</h1>
          {view === 'report' && hostname && <span className="host">{hostname.replace(/^www\./, '')}</span>}
        </div>
        {view === 'report' && (
          <button className="icon-btn" onClick={() => setView('settings')} aria-label="Réglages" title="Réglages">
            <GearIcon size={18} />
          </button>
        )}
      </header>

      {view === 'settings' && settings ? (
        <SettingsView settings={settings} whitelist={whitelist} onChange={updateSettings} />
      ) : (
        <ReportView loading={loading} hostname={hostname} report={report} whitelist={whitelist} enabled={settings?.enabled ?? true} />
      )}
    </main>
  );
}

/* ---------- Vue rapport ---------- */

function ReportView({ loading, hostname, report, whitelist, enabled }: {
  loading: boolean; hostname?: string; report: Report | null; whitelist: string[]; enabled: boolean;
}) {
  if (loading) return <div className="skeleton" />;
  if (!hostname) {
    return <Empty icon={<ShieldIcon size={26} />} title="Rien à analyser ici" text="Ouvrez une boutique en ligne pour lancer l'analyse." />;
  }
  if (isTrustedHost(hostname)) {
    return <Empty tone="ok" icon={<ShieldCheckIcon size={26} />} title="Site de confiance" text="Ce marchand fait partie des grands sites reconnus : il n'est pas analysé." />;
  }
  if (isListed(hostname, whitelist)) {
    return (
      <Empty icon={<EyeOffIcon size={26} />} title="Site ignoré" text="Vous avez choisi de ne plus analyser ce site.">
        <button className="btn btn-ghost" onClick={() => removeFromWhitelist(hostname)}>Analyser à nouveau</button>
      </Empty>
    );
  }
  if (!enabled) {
    return <Empty icon={<ShieldIcon size={26} />} title="Analyse désactivée" text="Réactivez-la dans les réglages." />;
  }
  if (!report) {
    return <Empty icon={<ShieldIcon size={26} />} title="Pas de boutique détectée" text="Cette page ne ressemble pas à une boutique en ligne (ou l'analyse est en cours)." />;
  }

  const max = Math.max(report.scamScore, report.dropshipScore);
  const lvl = LEVEL_TEXT[report.level];
  const links = comparisonLinks(report.product);
  const cmp = report.comparison;
  const currency = report.product?.currency ?? cmp?.currency ?? 'EUR';

  return (
    <>
      <section className={`hero hero-${report.level}`}>
        <ScoreRing value={max} level={report.level} size={72} stroke={7} />
        <div className="hero-text">
          <span className={`chip chip-${report.level}`}>
            {report.level === 'ok' ? <ShieldCheckIcon size={12} /> : <ShieldAlertIcon size={12} />}
            {lvl.short}
          </span>
          <strong>{lvl.title}</strong>
          <p>{verdict(report.scamScore, report.dropshipScore, report.level)}</p>
        </div>
      </section>

      <section className="meters">
        <Meter label="Risque d'arnaque" value={report.scamScore} />
        <Meter label="Dropshipping" value={report.dropshipScore} />
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Indices détectés</h2>
          <span className="count">{report.signals.length}</span>
        </div>
        {report.signals.length === 0 ? (
          <p className="muted">Aucun indice suspect.</p>
        ) : (
          <ul className="signals">
            {report.signals.map((s) => (
              <li key={s.id}>
                <span className={`dot dot-${severity(s)}`} />
                <div className="signal-body">
                  <span>{s.label}</span>
                  {s.detail && <small>{s.detail}</small>}
                </div>
                <div className="weights">
                  {s.scam > 0 && <span className="w w-scam" title="Points arnaque">+{s.scam}</span>}
                  {s.dropship > 0 && <span className="w w-drop" title="Points dropshipping">+{s.dropship}</span>}
                  {isTrust(s) && (
                    <span className="w w-trust" title={`Indice de confiance : ${s.scam} arnaque, ${s.dropship} dropshipping`}>
                      −{Math.max(-s.scam, -s.dropship)}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="legend">
          <span><i className="w w-scam">+n</i> arnaque</span>
          <span><i className="w w-drop">+n</i> dropshipping</span>
          {report.signals.some(isTrust) && <span><i className="w w-trust">−n</i> confiance</span>}
          {report.domainAgeDays != null && <span className="age">Domaine : {formatAge(report.domainAgeDays)}</span>}
        </div>
      </section>

      {links.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2><TagIcon size={14} /> Comparer le prix</h2>
          </div>
          {report.product?.price != null && (
            <div className="prices">
              <div>
                <span className="muted">Sur ce site</span>
                <b>{formatPrice(report.product.price, currency)}</b>
              </div>
              {cmp?.referencePrice != null && (
                <>
                  <div>
                    <span className="muted">AliExpress</span>
                    <b>≈ {formatPrice(cmp.referencePrice, cmp.currency ?? currency)}</b>
                  </div>
                  {cmp.ratio != null && cmp.ratio >= 1.5 && cmp.ratio <= MAX_PLAUSIBLE_RATIO && (
                    <span className="ratio">×{String(cmp.ratio).replace('.', ',')}</span>
                  )}
                </>
              )}
            </div>
          )}
          {cmp?.ratio != null && cmp.ratio > MAX_PLAUSIBLE_RATIO && (
            <p className="muted note">Écart trop grand : les résultats AliExpress ne correspondent sans doute pas à ce produit.</p>
          )}
          <div className="links">
            {links.map((l) => (
              <a key={l.label} href={l.url} target="_blank" rel="noreferrer">
                {l.label}
                <ExternalIcon size={12} />
              </a>
            ))}
          </div>
        </section>
      )}

      <footer className="actions">
        <button className="btn btn-ghost" onClick={() => addToWhitelist(hostname)}>
          <EyeOffIcon size={14} />
          Ignorer ce site
        </button>
      </footer>
    </>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="meter">
      <div className="meter-head">
        <span>{label}</span>
        <b>{value}<small>/100</small></b>
      </div>
      <div className="track">
        <div className={`fill fill-${levelFor(value)}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Empty({ icon, title, text, tone, children }: { icon: ReactNode; title: string; text: string; tone?: 'ok'; children?: ReactNode }) {
  return (
    <div className={`empty ${tone ? `empty-${tone}` : ''}`}>
      <div className="empty-icon">{icon}</div>
      <strong>{title}</strong>
      <p>{text}</p>
      {children}
    </div>
  );
}

function formatAge(days: number): string {
  if (days < 60) return `${days} jours`;
  if (days < 730) return `${Math.round(days / 30)} mois`;
  return `${Math.floor(days / 365)} ans`;
}

/* ---------- Vue réglages ---------- */

function SettingsView({ settings, whitelist, onChange }: {
  settings: Settings; whitelist: string[]; onChange: (patch: Partial<Settings>) => void;
}) {
  return (
    <>
      <section className="card">
        <Toggle
          label="Analyse automatique"
          hint="Analyse chaque boutique visitée."
          checked={settings.enabled}
          onChange={(v) => onChange({ enabled: v })}
        />
        <Toggle
          label="Comparaison AliExpress"
          hint="Envoie le titre du produit à AliExpress pour comparer les prix."
          checked={settings.priceCompare}
          onChange={(v) => onChange({ priceCompare: v })}
        />
      </section>

      <section className="card">
        <div className="setting-label">
          <span>Afficher l'alerte sur la page</span>
          <small>À partir de quel niveau la carte d'alerte apparaît.</small>
        </div>
        <div className="segmented" role="radiogroup">
          {([['warning', 'Prudence', '≥ 30'], ['danger', 'Danger', '≥ 60']] as const).map(([value, label, hint]) => (
            <button
              key={value}
              role="radio"
              aria-checked={settings.bannerLevel === value}
              className={settings.bannerLevel === value ? 'active' : ''}
              onClick={() => onChange({ bannerLevel: value })}
            >
              {label} <small>{hint}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Sites ignorés</h2>
          <span className="count">{whitelist.length}</span>
        </div>
        {whitelist.length === 0 ? (
          <p className="muted">Aucun. Utilisez « Ignorer ce site » pour ne plus analyser une boutique.</p>
        ) : (
          <ul className="ignored">
            {whitelist.map((h) => (
              <li key={h}>
                <span>{h}</span>
                <button className="icon-btn small" onClick={() => removeFromWhitelist(h)} aria-label={`Retirer ${h}`} title="Retirer">
                  <TrashIcon size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="about">Anti-Scam analyse la page localement. Seuls le nom de domaine (âge via RDAP) et le titre du produit quittent votre navigateur.</p>
    </>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle-row">
      <div className="setting-label">
        <span>{label}</span>
        <small>{hint}</small>
      </div>
      <input type="checkbox" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

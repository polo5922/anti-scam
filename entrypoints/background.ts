import { browser } from 'wxt/browser';
import { defineBackground } from 'wxt/utils/define-background';
import type { Message } from '@/lib/messaging';
import type { PageAnalysis, PriceComparison, Report } from '@/lib/types';
import { computeScores } from '@/lib/scoring';
import { cached, reportItem, settingsItem } from '@/lib/storage';
import { domainAgeSignals, fetchDomainAgeDays, hostnameSignals, registrableDomain } from '@/lib/detectors/domain';
import { buildSearchQuery, compareWithAliexpress, priceSignals } from '@/lib/detectors/priceCompare';

const BADGE_COLORS = { ok: '#16a34a', warning: '#f59e0b', danger: '#dc2626' } as const;

async function buildReport(analysis: PageAnalysis): Promise<Report> {
  const settings = await settingsItem.getValue();
  const domain = registrableDomain(analysis.hostname);

  const domainAgeDays = await cached(`age-${domain}`, () => fetchDomainAgeDays(domain));

  let comparison: PriceComparison | undefined;
  const product = analysis.product;
  if (settings.priceCompare && product?.title) {
    comparison = await cached(`ali-${buildSearchQuery(product.title)}-${product.price ?? ''}`, () => compareWithAliexpress(product));
  }

  const base = [...analysis.signals, ...hostnameSignals(analysis.hostname), ...domainAgeSignals(domainAgeDays)];
  // Le surprix AliExpress ne compte pleinement que si d'autres indices de dropshipping le confirment.
  const corroborated = base.some((s) => s.dropship >= 10 && s.id !== 'shopify');
  const { signals, scamScore, dropshipScore, level } = computeScores([...base, ...priceSignals(comparison, corroborated)]);

  return {
    url: analysis.url,
    hostname: analysis.hostname,
    signals,
    scamScore,
    dropshipScore,
    level,
    product,
    comparison,
    domainAgeDays,
    analyzedAt: Date.now(),
  };
}

// Manifest V3 (Chrome) : `action` ; Manifest V2 (Firefox) : `browserAction`.
const actionApi = () => browser.action ?? (browser as unknown as { browserAction: typeof browser.action }).browserAction;

async function updateBadge(tabId: number, report: Report | null) {
  const action = actionApi();
  if (!report) {
    await action.setBadgeText({ tabId, text: '' });
    return;
  }
  const score = Math.max(report.scamScore, report.dropshipScore);
  await action.setBadgeText({ tabId, text: report.level === 'ok' ? 'OK' : String(score) });
  await action.setBadgeBackgroundColor({ tabId, color: BADGE_COLORS[report.level] });
  await action.setTitle({
    tabId,
    title: `Anti-Scam — arnaque ${report.scamScore}/100, dropshipping ${report.dropshipScore}/100`,
  });
}

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((msg: Message, sender) => {
    if (msg.type === 'analyze') {
      const tabId = sender.tab?.id;
      return buildReport(msg.analysis).then(async (report) => {
        if (tabId != null) {
          await reportItem(tabId).setValue(report);
          await updateBadge(tabId, report);
        }
        return report;
      });
    }
    if (msg.type === 'getReport') {
      return reportItem(msg.tabId).getValue();
    }
    return undefined;
  });

  // Nouvelle navigation : on efface l'ancien rapport de l'onglet.
  browser.tabs.onUpdated.addListener((tabId, info) => {
    if (info.status === 'loading' && info.url) {
      void reportItem(tabId).removeValue();
      void updateBadge(tabId, null);
    }
  });
  browser.tabs.onRemoved.addListener((tabId) => void reportItem(tabId).removeValue());
});

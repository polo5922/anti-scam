import './style.css';
import ReactDOM from 'react-dom/client';
import { defineContentScript } from 'wxt/utils/define-content-script';
import { createShadowRootUi } from 'wxt/utils/content-script-ui/shadow-root';
import type { Report, Signal } from '@/lib/types';
import { sendMessage } from '@/lib/messaging';
import { levelRank } from '@/lib/scoring';
import { addToWhitelist, settingsItem, timersItem, whitelistItem } from '@/lib/storage';
import { isListed, isTrustedHost } from '@/lib/trustedSites';
import { extractProduct, isShopPage } from '@/lib/product';
import { promotionSignals } from '@/lib/detectors/promotions';
import { dropshippingSignals } from '@/lib/detectors/dropshipping';
import { legalSignals } from '@/lib/detectors/legal';
import { findCountdowns, liveCountdowns, timerSignals } from '@/lib/detectors/timers';
import { Banner } from './Banner';

/** Délai entre deux relevés des comptes à rebours, et durée d'observation des notifications dynamiques. */
const TIMER_SAMPLE_MS = 4000;
const OBSERVE_MS = 15000;

export default defineContentScript({
  matches: ['http://*/*', 'https://*/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',

  async main(ctx) {
    const hostname = location.hostname;
    const [settings, whitelist] = await Promise.all([settingsItem.getValue(), whitelistItem.getValue()]);
    if (!settings.enabled || isTrustedHost(hostname) || isListed(hostname, whitelist)) return;
    if (!isShopPage(document)) return;

    // Textes ajoutés après le chargement (popups « Marie vient d'acheter », etc.).
    const dynamicTexts: string[] = [];
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          const t = node.textContent?.trim();
          if (t && t.length < 300 && dynamicTexts.length < 300) dynamicTexts.push(t);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: false });
    ctx.onInvalidated(() => observer.disconnect());

    const firstTimers = findCountdowns(document);
    let timerSigs: Signal[] = [];
    let dismissed = false;

    const ui = await createShadowRootUi(ctx, {
      name: 'anti-scam-banner',
      position: 'inline',
      anchor: 'body',
      append: 'first',
      onMount: (container) => ReactDOM.createRoot(container),
      onRemove: (root) => root?.unmount(),
    });

    const show = (report: Report) => {
      if (dismissed || levelRank(report.level) < levelRank(settings.bannerLevel)) return;
      if (!ui.mounted) ui.mount();
      ui.mounted?.render(
        <Banner
          report={report}
          onClose={() => {
            dismissed = true;
            ui.remove();
          }}
          onIgnore={async () => {
            dismissed = true;
            await addToWhitelist(hostname);
            ui.remove();
          }}
        />,
      );
    };

    const run = async () => {
      if (ctx.isInvalid) return;
      const signals = [
        ...promotionSignals(document, dynamicTexts),
        ...dropshippingSignals(document),
        ...legalSignals(document),
        ...timerSigs,
      ];
      try {
        const report = await sendMessage({
          type: 'analyze',
          analysis: { url: location.href, hostname, signals, product: extractProduct(document) },
        });
        show(report);
      } catch {
        /* extension rechargée pendant l'analyse */
      }
    };

    await run();

    ctx.setTimeout(async () => {
      const { live, restarted } = liveCountdowns(firstTimers, findCountdowns(document));
      if (live.length) {
        const timers = await timersItem.getValue();
        timerSigs = timerSignals(live, restarted, timers[hostname]);
        await timersItem.setValue({ ...timers, [hostname]: { seconds: live[0]!.seconds, at: Date.now() } });
      }
      await run();
    }, TIMER_SAMPLE_MS);

    ctx.setTimeout(async () => {
      observer.disconnect();
      await run();
    }, OBSERVE_MS);
  },
});

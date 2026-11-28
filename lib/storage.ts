import { storage } from 'wxt/utils/storage';
import type { Report, Settings } from './types';

export const settingsItem = storage.defineItem<Settings>('local:settings', {
  fallback: { enabled: true, bannerLevel: 'warning', priceCompare: true },
});

/** Domaines que l'utilisateur a choisi d'ignorer. */
export const whitelistItem = storage.defineItem<string[]>('local:whitelist', { fallback: [] });

/** Dernière valeur vue d'un compte à rebours, par domaine (détection des timers qui se réinitialisent). */
export interface StoredTimer {
  seconds: number;
  at: number;
}
export const timersItem = storage.defineItem<Record<string, StoredTimer>>('local:timers', { fallback: {} });

export const reportItem = (tabId: number) =>
  storage.defineItem<Report | null>(`session:report-${tabId}`, { fallback: null });

const CACHE_TTL = 24 * 60 * 60 * 1000;

/** Cache clé/valeur avec expiration (âge des domaines, recherches AliExpress). */
export async function cached<T>(key: string, compute: () => Promise<T>): Promise<T> {
  const k = `local:cache-${key}` as const;
  const hit = await storage.getItem<{ at: number; value: T }>(k);
  if (hit && Date.now() - hit.at < CACHE_TTL) return hit.value;
  const value = await compute();
  // On ne met pas en cache un échec (réseau, captcha) : on réessaiera à la prochaine visite.
  if (value !== undefined) await storage.setItem(k, { at: Date.now(), value });
  return value;
}

const bare = (hostname: string) => hostname.replace(/^www\./, '');

export async function addToWhitelist(hostname: string) {
  const list = await whitelistItem.getValue();
  if (!list.includes(bare(hostname))) await whitelistItem.setValue([...list, bare(hostname)]);
}

export async function removeFromWhitelist(hostname: string) {
  const list = await whitelistItem.getValue();
  await whitelistItem.setValue(list.filter((h) => h !== bare(hostname)));
}

import { browser } from 'wxt/browser';
import type { PageAnalysis, Report } from './types';

export type Message =
  | { type: 'analyze'; analysis: PageAnalysis }
  | { type: 'getReport'; tabId: number };

export function sendMessage(msg: { type: 'analyze'; analysis: PageAnalysis }): Promise<Report>;
export function sendMessage(msg: { type: 'getReport'; tabId: number }): Promise<Report | null>;
export function sendMessage(msg: Message): Promise<unknown> {
  return browser.runtime.sendMessage(msg);
}

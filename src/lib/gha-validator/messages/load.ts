/**
 * Browser side: fetch only the language the page is in. Each `import()` is its
 * own chunk. An unknown language, or one that does not load, gives English; if
 * English does not load either, the promise rejects and the caller reports it.
 */
import type { Messages } from './en';

const english = (): Promise<Messages> => import('./en').then((m) => m.en);

const loaders: Partial<Record<string, () => Promise<Messages>>> = {
  de: () => import('./de').then((m) => m.de),
  es: () => import('./es').then((m) => m.es),
  fr: () => import('./fr').then((m) => m.fr),
  'pt-br': () => import('./pt-br').then((m) => m.ptBr),
};

export function loadMessages(lang: string | undefined): Promise<Messages> {
  const load = lang !== undefined && Object.hasOwn(loaders, lang) ? loaders[lang] : undefined;
  return load ? load().catch(english) : english();
}

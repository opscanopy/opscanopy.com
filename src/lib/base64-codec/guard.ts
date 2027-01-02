import type { Base64Mode } from './types';

/**
 * True when the text in the box may be a whole Kubernetes Secret, which is
 * stored nowhere. Read at the moment of use: the result follows the typing.
 * A `:` is never Base64, so in Decode mode it alone decides.
 */
export const mustNotStore = (mode: Base64Mode, text: string): boolean =>
  mode === 'decode'
    ? text.includes(':')
    : /["']?kind["']?\s*:\s*["']?(Secret|SecretList|List)\b/.test(text) || /^\s*["']?(data|stringData)["']?\s*:/m.test(text);

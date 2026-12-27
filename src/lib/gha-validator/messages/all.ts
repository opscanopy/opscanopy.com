/**
 * Every language at once, for the build (page frontmatter) and the tests.
 * Never import this in a browser script: it would send all five languages to
 * every visitor. The browser uses load.ts.
 */
import type { Locale } from '../../../i18n/config';
import { de } from './de';
import { en, type Messages } from './en';
import { es } from './es';
import { fr } from './fr';
import { ptBr } from './pt-br';

export const allMessages: Record<Locale, Messages> = { en, es, de, fr, 'pt-br': ptBr };

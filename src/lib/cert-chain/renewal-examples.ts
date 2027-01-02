/**
 * The example chips of the renewal check. The first one is what the page shows
 * at the start: it begins at a fixed date, so every build renders the same.
 */
import { DEFAULT_FORM, type RenewalForm } from './renewal';

export interface RenewalExample {
  id: string;
  label: string;
  form: RenewalForm;
}

export const renewalExamples: RenewalExample[] = [
  { id: 'every-two-months', label: 'Every two months', form: DEFAULT_FORM },
  {
    id: 'certbot-renew',
    label: 'certbot renew twice a day',
    form: { ...DEFAULT_FORM, cron: '0 0,12 * * *', job: 'third' },
  },
  { id: 'after-60', label: '60 days after issue', form: { ...DEFAULT_FORM, rule: 'after', days: '60' } },
  { id: 'before-30', label: '30 days before the end', form: { ...DEFAULT_FORM, rule: 'before', days: '30' } },
];

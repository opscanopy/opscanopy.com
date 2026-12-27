/**
 * Fill `{name}` placeholders in ONE pass, through a function, so text that came
 * from the visitor is never read as a template (`{x}`) or as a replacement
 * pattern (`$&`). A name without a value stays as written.
 */
export function format(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{([a-zA-Z]+)\}/g, (whole, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : whole,
  );
}

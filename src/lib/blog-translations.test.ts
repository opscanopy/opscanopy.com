// Blog translation guard: a translated post carries the same facts as its
// English source. For every file in src/content/blog/{de,es,fr,pt-br}/ this
// compares with the English file of the same name:
//
//   - updatedDate (or none in both) and tags
//   - code blocks: the same number with the same code. Only the words of a
//     comment may be translated; the comment itself has to stay.
//   - pictures, in order
//   - internal links: each goes to the same page, as often as in English, with
//     or without the language prefix. A #fragment is not compared, because
//     headings are translated.
//
// One language only (the names of the tests start with "de/", "es/", ...):
//   npx vitest run src/lib/blog-translations.test.ts -t "de/"
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { isEnglishOnlyKey } from '../i18n/paths';

const BLOG = join(dirname(fileURLToPath(import.meta.url)), '..', 'content', 'blog');
const LANGS = ['de', 'es', 'fr', 'pt-br'] as const;
type Lang = (typeof LANGS)[number];

/**
 * Differences that were already on main on 2027-01-02, by post and exact
 * message. An entry that no longer occurs fails too, so the list only shrinks.
 */
const NAMES = 'placeholders of a syntax line and the name of an invented folder are translated';
const PROSE = 'the explanation after the sum is a sentence, not output';
const EXTRA = 'the translation links a page once more than the English post';
const KNOWN: { post: string; reason: string; differences: string[] }[] = [
  {
    post: 'de/chmod-command-linux.md',
    reason: NAMES,
    differences: [
      'code block 1, line 1: "chmod [optionen] MODUS DATEI...", English has "chmod [options] MODE FILE..."',
      'code block 1, line 2: "chmod [optionen] --reference=REFERENZDATEI DATEI...", English has "chmod [options] --reference=REF_FILE FILE..."',
      'code block 4, line 1: "find projekt/ -type d -exec chmod 755 {} +", English has "find project/ -type d -exec chmod 755 {} +"',
      'code block 4, line 2: "find projekt/ -type f -exec chmod 644 {} +", English has "find project/ -type f -exec chmod 644 {} +"',
      'code block 5, line 1: "chmod -R u=rwX,go=rX projekt/", English has "chmod -R u=rwX,go=rX project/"',
    ],
  },
  {
    post: 'de/chown-command-linux.md',
    reason: NAMES,
    differences: [
      'code block 1, line 1: "chown [optionen] BESITZER[:GRUPPE] DATEI...", English has "chown [options] OWNER[:GROUP] FILE..."',
      'code block 1, line 2: "chown [optionen] --reference=REFERENZDATEI DATEI...", English has "chown [options] --reference=REF_FILE FILE..."',
    ],
  },
  {
    post: 'de/how-to-read-cidr-notation.md',
    reason: PROSE,
    differences: [
      'code block 3, line 3: "AND  = 00100000 = 32   -> ergibt 10.0.32.0, also liegt 10.0.37.200 im Block", English has "AND  = 00100000 = 32   -> matches 10.0.32.0, so 10.0.37.200 is inside"',
    ],
  },
  {
    post: 'es/chmod-command-linux.md',
    reason: NAMES,
    differences: [
      'code block 1, line 1: "chmod [opciones] MODO ARCHIVO...", English has "chmod [options] MODE FILE..."',
      'code block 1, line 2: "chmod [opciones] --reference=ARCHIVO_REF ARCHIVO...", English has "chmod [options] --reference=REF_FILE FILE..."',
      'code block 4, line 1: "find proyecto/ -type d -exec chmod 755 {} +", English has "find project/ -type d -exec chmod 755 {} +"',
      'code block 4, line 2: "find proyecto/ -type f -exec chmod 644 {} +", English has "find project/ -type f -exec chmod 644 {} +"',
      'code block 5, line 1: "chmod -R u=rwX,go=rX proyecto/", English has "chmod -R u=rwX,go=rX project/"',
    ],
  },
  {
    post: 'es/chmod-command-linux.md',
    reason: EXTRA,
    differences: [
      'link to /chmod-calculator/777/ is not in the English post',
    ],
  },
  {
    post: 'es/chown-command-linux.md',
    reason: NAMES,
    differences: [
      'code block 1, line 1: "chown [opciones] PROPIETARIO[:GRUPO] ARCHIVO...", English has "chown [options] OWNER[:GROUP] FILE..."',
      'code block 1, line 2: "chown [opciones] --reference=ARCHIVO_REF ARCHIVO...", English has "chown [options] --reference=REF_FILE FILE..."',
    ],
  },
  {
    post: 'fr/chmod-command-linux.md',
    reason: NAMES,
    differences: [
      'code block 1, line 1: "chmod [options] MODE FICHIER...", English has "chmod [options] MODE FILE..."',
      'code block 1, line 2: "chmod [options] --reference=FICHIER_REF FICHIER...", English has "chmod [options] --reference=REF_FILE FILE..."',
      'code block 4, line 1: "find projet/ -type d -exec chmod 755 {} +", English has "find project/ -type d -exec chmod 755 {} +"',
      'code block 4, line 2: "find projet/ -type f -exec chmod 644 {} +", English has "find project/ -type f -exec chmod 644 {} +"',
      'code block 5, line 1: "chmod -R u=rwX,go=rX projet/", English has "chmod -R u=rwX,go=rX project/"',
    ],
  },
  {
    post: 'fr/chown-command-linux.md',
    reason: NAMES,
    differences: [
      'code block 1, line 1: "chown [options] PROPRIÉTAIRE[:GROUPE] FICHIER...", English has "chown [options] OWNER[:GROUP] FILE..."',
      'code block 1, line 2: "chown [options] --reference=FICHIER_REF FICHIER...", English has "chown [options] --reference=REF_FILE FILE..."',
    ],
  },
  {
    post: 'fr/validate-gitlab-ci-yml.md',
    reason: EXTRA,
    differences: [
      'link to /gitlab-ci-validator/ is not in the English post',
    ],
  },
  {
    post: 'pt-br/chmod-command-linux.md',
    reason: NAMES,
    differences: [
      'code block 1, line 1: "chmod [opções] MODO ARQUIVO...", English has "chmod [options] MODE FILE..."',
      'code block 1, line 2: "chmod [opções] --reference=ARQUIVO_REF ARQUIVO...", English has "chmod [options] --reference=REF_FILE FILE..."',
      'code block 4, line 1: "find projeto/ -type d -exec chmod 755 {} +", English has "find project/ -type d -exec chmod 755 {} +"',
      'code block 4, line 2: "find projeto/ -type f -exec chmod 644 {} +", English has "find project/ -type f -exec chmod 644 {} +"',
      'code block 5, line 1: "chmod -R u=rwX,go=rX projeto/", English has "chmod -R u=rwX,go=rX project/"',
    ],
  },
  {
    post: 'pt-br/chown-command-linux.md',
    reason: NAMES,
    differences: [
      'code block 1, line 1: "chown [opções] DONO[:GRUPO] ARQUIVO...", English has "chown [options] OWNER[:GROUP] FILE..."',
      'code block 1, line 2: "chown [opções] --reference=ARQUIVO_REF ARQUIVO...", English has "chown [options] --reference=REF_FILE FILE..."',
    ],
  },
];

interface Post {
  updated: string;
  tags: string;
  code: string[];
  pictures: string[];
  links: string[];
}

/** Cut a comment down to its marker. A marker inside quotes is not a comment. */
function withoutCommentText(line: string): string {
  let quote = '';
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === '\\' && quote === '"') i++;
      else if (c === quote) quote = '';
    } else if ((c === '"' || c === "'" || c === '`') && line.indexOf(c, i + 1) > i) {
      quote = c;
    } else if (i === 0 || /\s/.test(line[i - 1])) {
      if (c === '#' && /^#+(\s|$)/.test(line.slice(i))) return `${line.slice(0, i).trimEnd()} #`;
      if (line.startsWith('// ', i)) return `${line.slice(0, i).trimEnd()} //`;
    }
  }
  return line.trimEnd();
}

/** The page a link goes to, without the prefix of the post's own language. */
function pageOf(href: string, lang: string): string {
  const path = href.replace(/^https:\/\/opscanopy\.com(?=\/|$)/, '').replace(/[?#].*$/, '') || '/';
  const slashed = path.endsWith('/') || /\.[a-z]+$/.test(path) ? path : `${path}/`;
  const prefix = `/${lang}/`;
  if (lang === 'en' || !slashed.startsWith(prefix)) return slashed;
  const key = slashed.slice(prefix.length - 1);
  // /de/learn/ or /de/blog/<not translated>/ is a 404, not the same page.
  if (isEnglishOnlyKey(key)) return slashed;
  const post = key.match(/^\/blog\/([^/]+)\/$/)?.[1];
  return post && !existsSync(join(BLOG, lang, `${post}.md`)) ? slashed : key;
}

function parse(src: string, lang: string): Post {
  const text = src.replace(/\r\n/g, '\n');
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) throw new Error('no front matter');
  const data = yaml.load(fm[1]) as { updatedDate?: Date | string; tags?: string[] };
  const code: string[] = [];
  const body = text
    .slice(fm[0].length)
    .replace(/^([ \t>]*)(`{3,}|~{3,})([^\n`]*)\n([\s\S]*?)\n\1\2[ \t]*$/gm, (_, _indent, _fence, info: string, inner: string) => {
      code.push([info.trim(), ...inner.split('\n').map(withoutCommentText)].join('\n'));
      return '';
    })
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/`[^`\n]+`(?!\]\()/g, (m) => m.replace(/[[\]()]/g, ' '));
  const pictures = [...body.matchAll(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)|<img\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1] ?? m[2]);
  const links = [...body.matchAll(/(?<!!)\[(?:[^[\]]|\[[^\]]*\])*\]\(([^)\s]+)[^)]*\)|<a\b[^>]*\bhref="([^"]+)"|^\[[^\]]+\]:\s*(\S+)/gm)]
    .map((m) => m[1] ?? m[2] ?? m[3])
    .filter((h) => /^(\/(?!\/)|https:\/\/opscanopy\.com(\/|$))/.test(h))
    .map((h) => pageOf(h, lang))
    .sort();
  const upd = data.updatedDate;
  return {
    updated: upd === undefined ? 'none' : upd instanceof Date ? upd.toISOString().slice(0, 10) : String(upd),
    tags: (data.tags ?? []).join(', '),
    code,
    pictures,
    links,
  };
}

/** What `a` holds more often than `b`. */
function surplus(a: string[], b: string[]): string[] {
  const rest = [...b];
  return a.filter((x) => {
    const i = rest.indexOf(x);
    if (i === -1) return true;
    rest.splice(i, 1);
    return false;
  });
}

function differences(en: Post, tr: Post): string[] {
  const out: string[] = [];
  if (en.updated !== tr.updated) out.push(`updatedDate is ${tr.updated}, English has ${en.updated}`);
  if (en.tags !== tr.tags) out.push(`tags are [${tr.tags}], English has [${en.tags}]`);
  if (en.code.length !== tr.code.length) out.push(`${tr.code.length} code blocks, English has ${en.code.length}`);
  else
    en.code.forEach((block, i) => {
      if (block === tr.code[i]) return;
      const a = block.split('\n');
      const b = tr.code[i].split('\n');
      if (a.length !== b.length) out.push(`code block ${i + 1} has ${b.length - 1} lines, English has ${a.length - 1}`);
      // Every line, so that an allowed one cannot hide the next. Line 0 is the language after ```.
      a.slice(0, b.length).forEach((line, n) => {
        if (line !== b[n]) out.push(`code block ${i + 1}, line ${n}: ${JSON.stringify(b[n])}, English has ${JSON.stringify(line)}`);
      });
    });
  if (en.pictures.join() !== tr.pictures.join()) out.push(`pictures are [${tr.pictures.join(', ')}], English has [${en.pictures.join(', ')}]`);
  for (const l of surplus(en.links, tr.links)) out.push(`link to ${l} is missing`);
  for (const l of surplus(tr.links, en.links)) out.push(`link to ${l} is not in the English post`);
  return out;
}

const read = (lang: string, file: string) => parse(readFileSync(join(BLOG, lang, file), 'utf8'), lang);

describe('translated posts match their English source', () => {
  for (const lang of LANGS) {
    for (const file of readdirSync(join(BLOG, lang)).filter((f) => f.endsWith('.md'))) {
      const post = `${lang}/${file}`;
      it(post, () => {
        expect(existsSync(join(BLOG, 'en', file)), `${post}: there is no English post of this name`).toBe(true);
        const found = differences(read('en', file), read(lang, file));
        const known = KNOWN.filter((k) => k.post === post).flatMap((k) => k.differences);
        const problems = [
          ...surplus(found, known).map((d) => `${post}: ${d}`),
          ...surplus(known, found).map((d) => `${post}: no longer differs, remove it from KNOWN: ${d}`),
        ];
        expect(problems, problems.join('\n')).toEqual([]);
      });
    }
  }
});

it('KNOWN names only posts that exist', () => {
  expect(KNOWN.map((k) => k.post).filter((p) => !existsSync(join(BLOG, p)))).toEqual([]);
});

describe('the comparison itself', () => {
  const EN = [
    '---', 'title: "T"', 'updatedDate: 2027-01-02', 'tags: ["tls", "cron"]', '---',
    '![Cover](/blog/x-hero.svg)', 'See the [tool](/certificate-decoder/) and the [guide](/learn/guides/linux-for-devops/#a).',
    '```bash', '# look first', 'certbot renew -q  # twice a day', 'echo "a # b"', '```', '',
  ].join('\n');
  const check = (from: string, to: string, lang: Lang = 'de') => {
    expect(EN).toContain(from);
    return differences(parse(EN, 'en'), parse(EN.replace(from, to), lang));
  };

  it('accepts translated comments, a language prefix, another fragment and CRLF', () => {
    expect(check('# look first', '# erst nachsehen')).toEqual([]);
    expect(check('# twice a day', '# zweimal am Tag')).toEqual([]);
    expect(check('/certificate-decoder/', '/de/certificate-decoder/')).toEqual([]);
    expect(check('#a)', '#b)')).toEqual([]);
    expect(differences(parse(EN, 'en'), parse(EN.replace(/\n/g, '\r\n'), 'de'))).toEqual([]);
  });

  it('names every kind of difference', () => {
    expect(check('updatedDate: 2027-01-02\n', '')).toEqual(['updatedDate is none, English has 2027-01-02']);
    expect(check('"tls", ', '')).toEqual(['tags are [cron], English has [tls, cron]']);
    expect(check('renew -q', 'renew')).toEqual(['code block 1, line 2: "certbot renew #", English has "certbot renew -q #"']);
    expect(check('"a # b"', '"a # c"')).toHaveLength(1);
    expect(check('# look first\n', '')[0]).toBe('code block 1 has 2 lines, English has 3');
    expect(check('x-hero', 'y-hero')).toHaveLength(1);
    expect(check('[tool](/certificate-decoder/)', 'tool')).toEqual(['link to /certificate-decoder/ is missing']);
  });

  it('rejects a prefix that leads to a missing page or another language', () => {
    expect(check('/learn/', '/de/learn/')).toHaveLength(2);
    expect(check('/certificate-decoder/', '/es/certificate-decoder/')).toHaveLength(2);
  });
});

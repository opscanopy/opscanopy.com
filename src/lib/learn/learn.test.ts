import { describe, it, expect } from 'vitest';
import { tracks } from '../../data/learn';
import { roadmaps } from '../../data/roadmaps';
import { tools } from '../../data/tools';
import { days } from '../../data/mission90';

const toolSlugs = new Set(tools.map((t) => t.slug));
const trackSlugs = new Set(tracks.map((t) => t.slug));

/** Day N of a `/mission-90/day/N/` href, or undefined for every other href. */
const lessonDay = (href: string): number | undefined => {
  const m = /^\/mission-90\/day\/([1-9]\d*)\/$/.exec(href);
  return m ? Number(m[1]) : undefined;
};
/** Only live days build a page, so a link to any other day is a 404. */
const isLiveLesson = (href: string, registry: { day: number; status: string }[] = days): boolean => {
  const n = lessonDay(href);
  return n !== undefined && registry.some((d) => d.day === n && d.status === 'live');
};

describe('learn registry ↔ roadmaps integrity', () => {
  it('every roadmap.track (except devops) maps to a registry track', () => {
    for (const r of roadmaps) {
      if (r.track === 'devops') continue;
      expect(trackSlugs.has(r.track), `roadmap "${r.slug}" → unknown track "${r.track}"`).toBe(true);
    }
  });

  it('every track.roadmapSlug points to an existing roadmap', () => {
    const roadmapSlugs = new Set(roadmaps.map((r) => r.slug));
    for (const t of tracks) {
      if (!t.roadmapSlug) continue;
      expect(roadmapSlugs.has(t.roadmapSlug), `track "${t.slug}" → missing roadmap "${t.roadmapSlug}"`).toBe(true);
    }
  });

  it('every roadmap node has a target (guideSlug or href) and a valid kind', () => {
    for (const r of roadmaps) {
      for (const s of r.stages) {
        for (const n of s.nodes) {
          expect(Boolean(n.guideSlug || n.href), `node "${n.label}" in "${r.slug}" has no target`).toBe(true);
          expect(['core', 'optional']).toContain(n.kind);
        }
      }
    }
  });

  it('every internal node href is a live Mission 90 lesson or a real tool', () => {
    for (const r of roadmaps) {
      for (const s of r.stages) {
        for (const n of s.nodes) {
          if (n.href && n.href.startsWith('/') && !n.href.startsWith('/learn')) {
            if (isLiveLesson(n.href)) continue;
            const slug = n.href.slice(1);
            expect(toolSlugs.has(slug), `node "${n.label}" → unknown tool "${slug}"`).toBe(true);
          }
        }
      }
    }
  });

  it('refuses a lesson that is not live, does not exist or is misspelt', () => {
    const registry = [
      { day: 17, status: 'live' },
      { day: 18, status: 'draft' },
    ];
    expect(isLiveLesson('/mission-90/day/17/', registry)).toBe(true);
    expect(isLiveLesson('/mission-90/day/18/', registry)).toBe(false);
    for (const href of ['/mission-90/day/0/', '/mission-90/day/91/', '/mission-90/day/17', '/mission-90/day/017/', '/mission-90/', '/mission-90/day/17/x/']) {
      expect(isLiveLesson(href), href).toBe(false);
    }
  });
});

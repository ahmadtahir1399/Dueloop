// In-app guides: every "where in the app" link points at a screen that exists, slugs are unique, and every guide has
// steps. Keeps the guides honest when routes move (CLAUDE.md rule 42: no document claims what the code does not do).
import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PERMISSIONS } from '@dueloop/authz';
import { GUIDES } from '../features/guides/content.ts';

const appDir = path.resolve(import.meta.dirname, '../app/(staff)/(app)');

describe('guides', () => {
  it('have unique slugs and at least two steps each', () => {
    const slugs = GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const g of GUIDES) expect(g.steps.length, g.slug).toBeGreaterThanOrEqual(2);
  });

  it('link only to screens that exist', () => {
    for (const g of GUIDES) {
      for (const s of g.steps) {
        if (!s.where) continue;
        const route = s.where.href.replace(/^\//, '');
        expect(existsSync(path.join(appDir, route, 'page.tsx')), `${g.slug}: ${s.where.href}`).toBe(true);
      }
    }
  });

  it('name only permissions from the role matrix', () => {
    const ids = new Set(PERMISSIONS.map((p) => p.id));
    for (const g of GUIDES) for (const p of g.permissions) expect(ids.has(p), `${g.slug}: ${p}`).toBe(true);
  });
});

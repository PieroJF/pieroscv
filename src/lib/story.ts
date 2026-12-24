import { routeName } from './project-routes';

export type Choice = {
  tab: string;
  value: string;
  caption: string;
  note: string;
  rows?: [string, string][];
};

export type Story = {
  teaser: string;
  lead: string;
  work: string;
  limit: string;
  related: string;
  choices: Choice[];
};

export function validateStories(ids: string[], rows: Record<string, Story>): void {
  const paths = ids.map(routeName);
  if (new Set(paths).size !== ids.length || ids.length !== Object.keys(rows).length)
    throw new Error('Duplicate route or story count mismatch');
  for (const id of ids) {
    const s = rows[id];
    if (!s || s.related === id || !ids.includes(s.related)) throw new Error('Missing story or related ID: ' + id);
    const options = s.choices;
    const copy = [s.teaser, s.lead, s.work, s.limit, ...options.flatMap(c =>
      [c.tab, c.value, c.caption, c.note, ...(c.rows ?? []).flat()])];
    const expectedCount = id === 'atelier-metrology' ? 4 : 2;
    if (
      options.length !== expectedCount ||
      new Set(options.map(c => c.tab)).size !== options.length ||
      copy.some(t => typeof t !== 'string' || !t.trim())
    ) {
      throw new Error('Invalid evidence: ' + id);
    }
  }
}

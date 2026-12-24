import { test, expect } from 'vitest';
import { validateStories } from '../../src/lib/story';
import { stories } from '../../src/data/stories';

const ids = [
  'qarm-fruit-sorting', 'robodk-fiab', 'atelier-metrology', 'moose-navigation',
  'fred-factory', 'lattice-planning', 'purchase-orders', 'hotel-ai-chatbot',
  'drive-control', 'drawing-automation', 'bora-pms', 'hotel-saas',
  'retail', 'panoptes', 'workflow-recovery', 'closed-title',
  'execution', 'forging-skill', 'academic-tools',
];

test('covers the audited catalogue and rejects incomplete or colliding input', () => {
  validateStories(ids, stories);
  expect(Object.values(stories).flatMap(story => story.choices)).toHaveLength(40);
  expect(() => validateStories([...ids, ids[0]], stories)).toThrow();
  const collision = { ...stories, 'clearpath-moose': stories['moose-navigation'] };
  expect(() => validateStories([...ids, 'clearpath-moose'], collision)).toThrow();
  expect(() => validateStories(ids.slice(1), stories)).toThrow();
  const bad = structuredClone(stories);
  bad.retail.related = 'retail';
  expect(() => validateStories(ids, bad)).toThrow();
  bad.retail.related = 'absent';
  expect(() => validateStories(ids, bad)).toThrow();
  bad.retail.related = 'purchase-orders';
  bad.retail.choices[0].tab = bad.retail.choices[1].tab;
  expect(() => validateStories(ids, bad)).toThrow();
  bad.retail.choices[0].tab = stories.retail.choices[0].tab;
  bad.retail.choices[0].value = ' ';
  expect(() => validateStories(ids, bad)).toThrow();
});

test('locks the units and distinguishes physical tests from simulated work', () => {
  const values = (id: string) => stories[id].choices.map(c => c.value);
  expect(values('qarm-fruit-sorting')).toEqual(['26 of 27', '7 of 14']);
  expect(values('fred-factory')).toEqual(['125.9 s', '503.3 s']);
  expect(values('atelier-metrology')).toEqual(['33.94 µm', '8.33 µm', '1.95 µm', '0.80 µm']);
  expect(stories['hotel-ai-chatbot'].related).toBe('bora-pms');
  expect(stories['lattice-planning'].limit).toContain('2.8 rad/s');
});

import { expect, test } from 'vitest';
import { indexHref, isShared, projectHref, routeName } from '../../src/lib/project-routes';

test('separates public names from legacy fragments', () => {
  expect(projectHref('moose-navigation')).toBe('/projects/clearpath-moose/');
  expect(indexHref('moose-navigation')).toBe('/projects/#moose-navigation');
  expect(projectHref('bora-pms')).toBe('/projects/bora-pms/');
  expect(routeName('atelier-metrology')).toBe('atelier-metrology');
  expect(['moose-navigation','atelier-metrology','bora-pms'].filter(isShared)).toEqual(['bora-pms']);
  expect(() => routeName('two words')).toThrow();
});

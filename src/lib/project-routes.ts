export function routeName(id: string): string {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('Invalid project ID: ' + id);
  return id === 'moose-navigation' ? 'clearpath-moose' : id;
}
export const projectHref = (id: string) => '/projects/' + routeName(id) + '/';
export const indexHref = (id: string) => '/projects/#' + id;
export const isShared = (id: string) => !['moose-navigation','atelier-metrology'].includes(id);

type Origin = { id: string; area: string; q: string };

function sameTab(e: MouseEvent, link: HTMLAnchorElement) {
  return !e.defaultPrevented && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey &&
    (!link.target || link.target === '_self') && !link.hasAttribute('download') && link.origin === location.origin;
}

// Transfer only a one-use key in the fragment. The search stays in this tab.
function send(e: MouseEvent, link: HTMLAnchorElement, origin: Origin) {
  if (!origin.area && !origin.q) return;
  const target = new URL(link.href);
  try {
    const key = 'project-' + crypto.randomUUID();
    sessionStorage.setItem(key, JSON.stringify(origin));
    target.hash = key;
    location.assign(target);
    e.preventDefault();
  } catch {
    // A blocked storage API leaves the native link intact.
  }
}

function take(): Origin | undefined {
  if (!/^#project-[a-f0-9-]{36}$/.test(location.hash)) return;
  const key = location.hash.slice(1);
  history.replaceState(history.state, '', location.pathname + location.search);
  try {
    const raw = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    const data = raw && JSON.parse(raw);
    if (typeof data?.id === 'string' && /^[a-z0-9-]+$/.test(data.id) &&
        typeof data.area === 'string' && typeof data.q === 'string') {
      return { id: data.id, area: data.area, q: data.q };
    }
  } catch {
    // A missing or unreadable transfer is equivalent to an independent visit.
  }
}

export function connectIndex() {
  const origin = take();
  if (origin && document.getElementById(origin.id)?.classList.contains('project')) {
    const url = new URL(location.href);
    if (origin.area) url.searchParams.set('area', origin.area);
    if (origin.q) url.searchParams.set('q', origin.q);
    url.hash = origin.id;
    history.replaceState(history.state, '', url);
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-case]')) {
    link.addEventListener('click', e => {
      const card = link.closest<HTMLElement>('article.project');
      if (!card || !sameTab(e, link)) return;
      const url = new URL(location.href);
      url.hash = card.id;
      history.replaceState(history.state, '', url);
      send(e, link, { id: card.id, area: url.searchParams.get('area') || '', q: url.searchParams.get('q') || '' });
    });
  }
}

export function connectDetail() {
  const back = document.querySelector<HTMLAnchorElement>('a[data-return]');
  if (!back) return;
  const id = back.hash.slice(1);
  const origin: Origin | undefined = take() ?? history.state?.projectOrigin;
  if (origin?.id !== id) return;
  // Preserve this visit on reload, including jumps to sections within a case.
  const remember = () => history.replaceState({ ...history.state, projectOrigin: origin }, '', location.href);
  remember();
  window.addEventListener('popstate', remember);
  back.addEventListener('click', e => {
    if (sameTab(e, back)) send(e, back, origin);
  });
}

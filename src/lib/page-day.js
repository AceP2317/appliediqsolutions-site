/* WHICH PAGE FILE BUILT A ROUTE, so the marketing layout can look up that page's content day. Pure, so a
   gate can check the same function the layout runs. A static file wins over a [param] file. */
export function pageFileFor(pathname, files) {
  const p = ('/' + pathname.split('/').filter(Boolean).join('/')).replace(/\.html$/, '').replace(/^\/$/, '');
  for (const c of [`src/pages${p}/index.astro`, `src/pages${p}.astro`]) if (files.includes(c)) return c;
  const dynamic = files
    .filter((f) => f.includes('['))
    .sort((a, b) => a.split('[').length - b.split('[').length);
  for (const f of dynamic) {
    const route = f.replace(/^src\/pages/, '').replace(/\.astro$/, '').replace(/\/index$/, '');
    const pattern = route
      .replace(/\[\.\.\.[^\]]+\]/g, '\u0001')
      .replace(/\[[^\]]+\]/g, '\u0002')
      .replace(/[.*+?^${}()|\\]/g, '\\$&')
      .replace(/\u0001/g, '.*')
      .replace(/\u0002/g, '[^/]+');
    if (new RegExp(`^${pattern}$`).test(p)) return f;
  }
  return null;
}

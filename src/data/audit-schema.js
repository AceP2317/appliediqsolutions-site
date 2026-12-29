/* The structured data an audit page hands a search engine: the service, each audit as an offer at its own price, and
   the page's place under the home page. Prices arrive as the page prints them, so the two cannot disagree. */
export function auditSchema(origin, { path, name, type, description, offers }) {
  return [
    {
      '@type': 'Service',
      '@id': `${origin}${path}#service`,
      name,
      serviceType: type,
      provider: { '@id': `${origin}/#organization` },
      areaServed: 'US',
      description,
      offers: offers.map((o) => ({
        '@type': 'Offer', name: o.name, price: Number(o.price.replace(/[$,]/g, '')), priceCurrency: 'USD', description: o.qualifier,
      })),
    },
    crumbs(origin, [[name, path]]),
  ];
}

export const crumbs = (origin, trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...trail].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${origin}${path}` })),
});

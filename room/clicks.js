// Counts the useful clicks with umami: no cookie, nothing about the person.
// Without the tracker (local preview, blocked script) nothing is sent.
// Action names are in French because they only show up on elie's own dashboard.
export function track(action, detail) {
  globalThis.umami?.track?.(action, detail ? { detail } : undefined);
}

const SOCIAL = {
  'github.com/Youplala': 'GitHub',
  'www.linkedin.com/in/eliebrosset': 'LinkedIn',
  'x.com/eliebrosset': 'X',
};
// [action, detail] for a link worth counting, or null. Query strings are never sent.
export function describeLink(href, from, resume = false) {
  let url;
  try {
    url = new URL(href, from);
  } catch {
    return null;
  }
  if (url.protocol === 'mailto:') return ['E-mail'];
  if (url.protocol === 'blob:') return ['Carte postale téléchargée'];
  if (!/^https?:$/.test(url.protocol) || url.host === new URL(from).host) return null;
  const target = (url.host + url.pathname).replace(/\/$/, '').slice(0, 120);
  if (resume) return ['CV en entier', target.endsWith('/pdf') ? 'PDF' : 'Page web'];
  if (SOCIAL[target]) return ['Réseau', SOCIAL[target]];
  return ['Lien sortant', target];
}

if (globalThis.document) {
  const onClick = (event) => {
    if (event.button > 1) return;
    const link = event.target.closest?.('a[href]');
    const action = link && describeLink(link.href, location.href, !!link.closest('.resume'));
    if (action) track(...action);
  };
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
}

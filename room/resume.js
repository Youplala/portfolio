import { track } from './clicks.js';

// The link is the PDF served by the public Reactive Resume profile.
export const pdf = 'https://rxresu.me/api/resumes/eliebrosset/ai-product-engineer-portfolio/pdf';
export async function openResume(dialog, container, url) {
  const page = document.createElement('section');
  page.className = 'resume';
  const nav = document.createElement('nav');
  for (const [text, href] of [
    ['full cv ↗', url],
    ['open pdf ↗', pdf],
  ]) {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = text;
    nav.append(link);
  }
  const body = document.createElement('div');
  body.className = 'pages';
  body.textContent = 'opening my cv…';
  page.append(nav, body);
  container.replaceChildren(page);
  dialog.showModal();
  track('CV ouvert');
  dialog.scrollTop = 0;
  try {
    const files = await (await fetch('./room/cv.json', { cache: 'no-cache' })).json();
    if (!Array.isArray(files) || files.length === 0) throw Error();
    const images = await Promise.all(
      files.map(async (file, i) => {
        if (!/^cv-[a-f0-9]{12}-[0-9]+\.png$/.test(file)) throw Error();
        const image = new Image();
        image.alt = 'elie brosset · ai product engineer · cv · page ' + (i + 1);
        image.src = './room/' + file;
        await image.decode();
        return image;
      }),
    );
    body.replaceChildren(...images);
  } catch {
    body.textContent = 'open the full cv or the original pdf above.';
  }
}

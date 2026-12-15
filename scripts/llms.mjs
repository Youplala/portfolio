// Writes /llms.txt: the 3D apartment as plain text, for assistants that do not run JavaScript.
// Everything comes from the project list and the resume, so it never drifts from the site.
import { readFile, writeFile } from 'node:fs/promises';
import { catalog } from '../room/catalog.js';

const SITE = 'https://eliebrosset.com/';
const JOBS = ['kynto', 'louis vuitton', 'product recognition', 'auchan', 'hr automation', 'lacoste', 'learning planet institute'];
const resume = await readFile('public/resume.md', 'utf8');
const profile = /## Profile\s+(.+)/.exec(resume)?.[1];
if (!profile) throw Error('No profile in resume.md');
for (const name of JOBS) if (!catalog.some((project) => project.name === name)) throw Error(`Unknown project: ${name}`);

const line = ({ name, desc, links }) =>
  links.length
    ? `- [${name}](${links[0][1]}): ${desc}${links.slice(1).map(([label, url]) => `. [${label}](${url})`).join('')}`
    : `- ${name}: ${desc}`;
const list = (keep) => catalog.filter((project) => project.name !== 'portfolio' && keep(project)).map(line).join('\n');

await writeFile('dist/llms.txt', `# Elie Brosset

> ${profile}

The home page is an interactive 3D apartment in Paris where every object is a project. It needs JavaScript; this file holds the same content as text.

## About

- [Resume](${SITE}resume.md): experience, skills, education and contact details, in Markdown
- [LinkedIn](https://www.linkedin.com/in/eliebrosset)
- [GitHub](https://github.com/Youplala)

## Projects

${list(({ name }) => !JOBS.includes(name))}

## Professional work

${list(({ name }) => JOBS.includes(name))}
`.replaceAll('’', "'"));
console.log('llms.txt written:', catalog.length - 1, 'projects');

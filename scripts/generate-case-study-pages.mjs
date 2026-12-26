import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const site = 'https://adrielmagalona.com';
const studies = [
  {
    slug: 'worksight', title: 'WorkSight',
    problem: 'Our team wanted to help managers spot signs of burnout without reducing an employee’s experience to a single score.',
    role: 'I designed the workflow, shaped how Team 4Sight explained the problem and pitched our prototype at BPI DataWave 2025.',
    decisions: 'The dashboard brings several wellness measures together. Managers can look at patterns across the team before deciding what to discuss with employees.',
    architecture: 'We used the Next.js App Router and TypeScript for the interface, with PostgreSQL hosted on Supabase.',
    results: 'We placed third in the Future of Work category at BPI DataWave 2025.',
    image: '/images/projects/worksight/3-1200.avif', alt: 'WorkSight wellness dashboard with category scores and a burnout risk summary',
    links: [['Repository', 'https://github.com/4sightorg/worksight']],
  },
  {
    slug: 'genesync', title: 'GeneSync',
    problem: 'GeneSync lets students see how an algorithm compares two sequences, one step at a time.',
    role: 'I worked with Group 5 on this academic project and presentation.',
    decisions: 'The app shows the scores in a grid and traces the path that produced the final alignment. Students can go back to a cell and inspect how it contributed to the result.',
    architecture: 'The SwiftUI app uses the Needleman–Wunsch algorithm for global sequence alignment.',
    results: 'Our demo lets students follow an example from the input screen to the alignment and similarity summary.',
    image: '/images/projects/genesync/genesync-demo.poster.jpg', alt: 'GeneSync’s start screen on an iPhone',
    links: [['Demo video', 'https://www.youtube.com/watch?v=tuJthrRh8Ik'], ['Repository', 'https://github.com/adr1el-m/gene-sync']],
  },
  {
    slug: 'odrs', title: 'Online Document Request System',
    problem: 'Grade 12 students at the University of Makati needed a way to check on school document requests without repeatedly asking staff for updates.',
    role: 'I built the student and staff interfaces, the server logic and the database for this school project.',
    decisions: 'Students sign in to request a document and check its status. Staff use a separate view to review each request and update its progress.',
    architecture: 'PHP handles sign-in and request processing. MySQL stores requests and their status.',
    results: 'Students and staff can follow the same request online from submission through processing.',
    image: '/images/projects/odrs/3-1200.avif', alt: 'University of Makati diploma request showing required documents and their status',
    links: [['Repository', 'https://github.com/adr1el-m/Online-Document-Request-System']],
  },
  {
    slug: 'dokq', title: 'DokQ',
    problem: 'Patients need to know when to arrive at the clinic. Staff need to know who is waiting and which appointments are coming up.',
    role: 'I contributed to Team 4Sight’s appointment and queue prototype for DLSU HackerCup 2025.',
    decisions: 'We gave patients a booking screen and a way to check the queue. Clinic staff have their own view for coordinating appointments.',
    architecture: 'We built the interface with React, Vite and TypeScript. The backend uses Node.js, Express and Firebase.',
    results: 'The prototype connects appointment booking with a queue that patients and staff can check.',
    image: '/images/projects/dokq/1-1200.avif', alt: 'DokQ clinic search and appointment booking page',
    links: [['Live demo', 'https://dokq.vercel.app/'], ['Repository', 'https://github.com/4sightorg/dokq']],
  },
  {
    slug: 'lingaplink', title: 'LingapLink',
    problem: 'LingapLink brings triage, appointment booking, messages and patient records into one healthcare prototype.',
    role: 'I implemented AI-assisted triage, helped connect the different parts of the app and presented our live demo with Carmen The ParaSight.',
    decisions: 'We connected the initial triage step to booking so that patients could continue in the same app. Providers can access messages and records from their dashboard.',
    architecture: 'We used React and TypeScript for the interface, Express for the API and Firebase for backend services.',
    results: 'Our team won the national championship at the 2025 Technovation Summit Start-up Hackathon.',
    image: '/images/projects/lingap-link/lingap-link.poster.jpg', alt: 'The patient and provider views in the LingapLink demo',
    links: [['Repository', 'https://github.com/adr1el-m/carmen-the-parasight']],
  },
];

function esc(value) { return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
for (const study of studies) {
  const url = `${site}/case-studies/${study.slug}`;
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: `${study.title} case study`, url, author: { '@type': 'Person', name: 'Adriel Magalona', url: site } }).replace(/</g, '\\u003c');
  const sections = [['My role', study.role], ['How it works', study.decisions], ['Technology', study.architecture], ['Result', study.results]];
  const links = study.links.map(([label, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`).join('');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(study.title)} Case Study | Adriel Magalona</title><meta name="description" content="${esc(study.problem)}"><link rel="canonical" href="${url}"><script type="application/ld+json">${schema}</script><link rel="stylesheet" href="/styles/detail-pages.css"></head><body><main class="page"><nav class="detail-topbar" aria-label="Portfolio navigation"><a class="back" href="/projects">← Portfolio projects</a><span class="detail-author">Adriel Magalona</span></nav><header class="page-heading"><h1>${esc(study.title)}</h1><p class="lead">${esc(study.problem)}</p></header><img class="hero" src="${esc(study.image)}" alt="${esc(study.alt)}"><div class="grid">${sections.map(([title, body]) => `<section class="block"><h2>${esc(title)}</h2><p>${esc(body)}</p></section>`).join('')}</div><nav class="links" aria-label="Project links">${links}</nav></main></body></html>`;
  const folder = path.join(dist, 'case-studies', study.slug);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'index.html'), html);
}
const sitemapPath = path.join(dist, 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  const entries = studies.map((study) => `  <url><loc>${site}/case-studies/${study.slug}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`).join('\n');
  fs.writeFileSync(sitemapPath, sitemap.replace('</urlset>', `${entries}\n</urlset>`));
}
console.log(`Generated ${studies.length} static case-study pages.`);

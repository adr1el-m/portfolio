import type { ProjectData, ProjectProof } from '@/types';
import { createPassReplay } from './pass-replay';

type Icons = Record<'external' | 'document' | 'trophy' | 'edit' | 'article', string>;

function node<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = ''): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function link(href: string, label: string, className: string): HTMLAnchorElement {
  const a = node('a', label, className);
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

function icon(markup: string): HTMLElement {
  const el = node('span', '', 'panel-icon');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = markup;
  return el;
}

function showStack(container: HTMLElement, value: string): void {
  if (!value) return;
  const items = value.split(value.includes('•') ? '•' : ',').map(part => part.trim()).filter(Boolean);
  const list = node('ul', '', 'stack-names');
  items.forEach(name => list.append(node('li', name)));
  container.append(node('h4', 'Tech stack'), list);
}

function teamCredits(proof: ProjectProof): HTMLDetailsElement {
  const { members = [], teamSlide } = proof;
  const details = node('details', '', 'project-team');
  const summary = node('summary');
  const heading = node('span', proof.team.split(' · ')[0]);
  heading.append(node('small', members.length + ' members · ' + proof.timeframe));
  const faces = node('span', '', 'team-faces');
  const list = node('ul');
  members.forEach((member, i) => {
    const row = node('li');
    if (teamSlide && teamSlide.centers[i] !== undefined) {
      // Reuse the original team slide for both sizes of each portrait.
      const { src, centers, width, diameter } = teamSlide;
      const portrait = node('span', '', 'team-portrait');
      portrait.setAttribute('aria-hidden', 'true');
      portrait.style.backgroundImage = 'url("' + src + '")';
      portrait.style.backgroundSize = (100 * width / diameter) + '% auto';
      portrait.style.backgroundPosition = (100 * (centers[i] - diameter / 2) / (width - diameter)) + '% center';
      faces.append(portrait.cloneNode());
      row.append(portrait);
    }
    const label = node('span', member.name);
    if (member.role) label.append(node('small', member.role));
    row.append(label);
    list.append(row);
  });
  summary.append(heading, faces);
  details.append(summary, list);
  return details;
}

/** One overview per project. A demo or repository can also be cited as evidence. */
export function renderProjectPanel(panel: HTMLElement, data: ProjectData, icons: Icons): void {
  const { proof, title, githubUrl, liveUrl, docsUrl, codedexUrl } = data;
  const fields = new Map(data.description.split(/\r?\n/).map(row => {
    const separator = row.indexOf(':');
    return [row.slice(0, separator), row.slice(separator + 1).trim()];
  }));
  panel.querySelector('h2')!.textContent = title;
  panel.querySelector('.project-info-description')!.textContent = data.summary || fields.get('Purpose') || data.description;

  const actions = panel.querySelector<HTMLElement>('.project-actions')!;
  const result = panel.querySelector<HTMLElement>('.project-result')!;
  const overview = panel.querySelector<HTMLElement>('.project-proof')!;
  const details = panel.querySelector<HTMLDetailsElement>('.project-build')!;
  const build = details.querySelector<HTMLElement>('.project-build-body')!;
  const resources = panel.querySelector<HTMLElement>('.project-resources')!;
  for (const part of [actions, result, overview, build, resources]) part.replaceChildren();

  const used = new Set<string>();
  function addLink(container: HTMLElement, href: string | undefined, label: string, kind: string, symbol?: string): void {
    if (!href || !/^(https:\/\/|\/(?!\/))/.test(href)) return;
    const key = new URL(href, location.origin).href.replace(/\/$/, '');
    if (used.has(key)) return;
    used.add(key);
    const a = link(href, label, kind);
    if (symbol) a.prepend(icon(symbol));
    a.append(node('span', '↗', 'panel-arrow'));
    a.lastElementChild!.setAttribute('aria-hidden', 'true');
    container.append(a);
  }

  const demo = /youtu\.be|youtube\.com/.test(liveUrl || '') ? 'Watch demo'
    : liveUrl?.includes('velxio.dev') ? 'Try simulation' : 'Live demo';
  addLink(actions, liveUrl, proof?.liveLabel || demo, 'project-live');
  addLink(actions, githubUrl, 'GitHub', 'project-github');
  if (!liveUrl) addLink(actions, proof?.caseStudyUrl, 'Read case study', 'project-study');

  const honor = proof?.evidence?.find(item => item.href.startsWith('/honors/'));
  if (proof?.award) {
    const { title: placement, event } = proof.award;
    const ribbon = honor ? link(honor.href, '', 'project-award') : node('div', '', 'project-award');
    const copy = node('div');
    copy.append(node('strong', placement), node('span', event));
    ribbon.append(icon(icons.trophy), copy);
    if (honor) {
      used.add(new URL(honor.href, location.origin).href);
      ribbon.append(node('span', '↗', 'panel-arrow'));
    }
    result.append(ribbon);
  }

  const contribution = proof?.contribution;
  if (contribution) overview.append(node('h3', 'My contribution'), node('p', contribution));
  if (proof?.members?.length) {
    overview.append(teamCredits(proof));
  } else if (proof) {
    const meta = node('dl');
    const facts = [
      [proof.teamLabel || 'Team', proof.team.split(' · ')[0]],
      [proof.timeframeLabel || 'When', proof.timeframe],
    ];
    for (const [key, value] of facts) {
      const fact = node('div');
      fact.append(node('dt', key), node('dd', value));
      meta.append(fact);
    }
    overview.append(meta);
  }
  if (title === 'SagapSat Pass Console') overview.append(createPassReplay());
  overview.hidden = !overview.childElementCount;

  // Avoid repeating the award as an outcome or the role as a second team description.
  const implementation = proof?.implementation || fields.get('Build');
  if (implementation) build.append(node('p', implementation));
  showStack(build, data.technologies);
  details.hidden = !build.childElementCount;
  details.open = !proof;

  addLink(resources, proof?.caseStudyUrl, 'Read case study', 'project-study', icons.article);
  addLink(resources, docsUrl, proof?.evidence?.find(item => item.href === docsUrl)?.label || 'Documentation', 'project-docs', icons.document);
  addLink(resources, codedexUrl, 'Codédex post', 'project-codedex', icons.edit);
  if (title === 'FinanceWise') addLink(resources, 'https://devpost.com/software/financewise', 'Devpost submission', 'project-devpost', icons.trophy);
  for (const item of proof?.evidence || []) addLink(resources, item.href, item.label, 'project-evidence', icons.external);
}

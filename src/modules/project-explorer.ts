import { getProjectProof } from '@/data/project-profiles';
import { getProjectRecords, normalizeKey, type PortfolioProjectRecord } from './portfolio-data';
import { trackPortfolioAction } from './portfolio-actions';

type ExplorerProject = PortfolioProjectRecord & {
  role: string;
  year: string;
  stack: string[];
};

type ExplorerEvent = CustomEvent<{
  action?: 'filter' | 'compare' | 'focus';
  value?: string;
  titles?: string[];
}>;

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

function yearFromTimeframe(timeframe?: string): string {
  const year = timeframe?.match(/\b20\d{2}\b/)?.[0];
  return year || 'Archive';
}

function textFromMarkup(value: string): string {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stackFromTechnologies(technologies: string): string[] {
  // A few legacy project cards store a rich technology table/list. Extract the
  // useful technology names before rendering the compact timeline text.
  const tableNames = Array.from(technologies.matchAll(/<tr>\s*<td>([\s\S]*?)<\/td>/gi))
    .map((match) => textFromMarkup(match[1]));
  const listItems = Array.from(technologies.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi))
    .map((match) => textFromMarkup(match[1]).replace(/^[^:]+:\s*/, ''));
  const values = tableNames.length || listItems.length
    ? [...tableNames, ...listItems]
    : technologies.split(/[•,]/).map((item) => textFromMarkup(item));

  return [...new Set(values.filter(Boolean))];
}

export class ProjectExplorer {
  private root: HTMLElement | null = null;
  private projects: ExplorerProject[] = [];
  private page = 0;
  private readonly pageSize = 9;
  private selected = new Set<string>();
  private filters = { year: 'all', category: 'all', role: 'all', stack: 'all' };

  constructor() {
    const article = document.querySelector<HTMLElement>('article.projects');
    const host = article?.querySelector<HTMLElement>('section.projects');
    if (!article || !host || article.querySelector('[data-project-explorer]')) return;

    this.projects = getProjectRecords().map((project) => {
      const proof = getProjectProof(project.title);
      return {
        ...project,
        role: proof?.role || 'Unspecified',
        year: yearFromTimeframe(proof?.timeframe),
        stack: stackFromTechnologies(project.technologies || ''),
      };
    }).sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || a.title.localeCompare(b.title));
    if (!this.projects.length) return;

    this.root = document.createElement('section');
    this.root.className = 'project-explorer';
    this.root.dataset.projectExplorer = 'true';
    this.root.setAttribute('aria-label', 'Project gallery');
    const slot = host.querySelector('[data-project-explorer-host]');
    if (slot) slot.appendChild(this.root);
    else host.prepend(this.root);
    this.bind();
    this.render();
    // Keep the source list available for search, schema, and the modal manager.
    host.querySelector('ul.project-list')?.setAttribute('hidden', '');
    window.dispatchEvent(new Event('portfolio:project-explorer-ready'));
  }

  private bind(): void {
    this.root?.addEventListener('change', (event) => {
      const select = (event.target as Element | null)?.closest<HTMLSelectElement>('[data-project-filter]');
      const key = select?.dataset.projectFilter as keyof typeof this.filters | undefined;
      if (!select || !key) return;
      this.filters[key] = select.value;
      this.page = 0;
      this.render();
    });

    this.root?.addEventListener('click', (event) => {
      const target = event.target as Element | null;
      if (target?.closest('[data-show-comparison]')) {
        this.root?.querySelector('.project-comparison')?.scrollIntoView({ behavior: 'instant' });
        this.root?.querySelector<HTMLElement>('[data-compare-clear]')?.focus({ preventScroll: true });
        return;
      }
      const pageButton = target?.closest<HTMLButtonElement>('[data-project-page]');
      if (pageButton) {
        this.page = Number(pageButton.dataset.projectPage);
        this.render();
        const status = this.root?.querySelector<HTMLElement>('.project-explorer-status');
        status?.focus({ preventScroll: true });
        status?.scrollIntoView({ behavior: 'instant' });
        return;
      }
      if (target?.closest('[data-project-reset]')) {
        this.applyQuickFilter('');
        this.root?.querySelector<HTMLElement>('[data-project-filter]')?.focus({ preventScroll: true });
        return;
      }
      const compare = target?.closest<HTMLButtonElement>('[data-compare-project]');
      if (compare?.dataset.compareProject) {
        this.toggle(compare.dataset.compareProject);
        return;
      }
      if (target?.closest('[data-compare-clear]')) {
        this.selected.clear();
        this.render();
        this.root?.querySelector('.project-explorer-status')?.scrollIntoView({ behavior: 'instant' });
      }
      if (target?.closest('[data-compare-featured]')) this.selectFeatured();
    });

    window.addEventListener('portfolio:project-explorer', (event) => {
      const detail = (event as ExplorerEvent).detail || {};
      if (detail.action === 'filter' && detail.value) this.applyQuickFilter(detail.value);
      if (detail.action === 'compare') {
        if (!detail.titles) return this.selectFeatured();
        this.selected.clear();
        detail.titles
          .slice(0, 3)
          .forEach((title) => this.selected.add(normalizeKey(title)));
        this.render();
        this.root?.querySelector('.project-comparison')?.scrollIntoView({ behavior: 'instant' });
      }
      if (detail.action === 'focus') this.root?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  private applyQuickFilter(value: string): void {
    this.page = 0;
    this.filters = { year: 'all', category: 'all', role: 'all', stack: 'all' };
    const normalized = normalizeKey(value);
    const stackMatch = this.stackOptions().find((item) => normalizeKey(item) === normalized);
    const categoryMatch = this.categoryOptions().find((item) => normalizeKey(item) === normalized);
    if (stackMatch) this.filters.stack = stackMatch;
    else if (categoryMatch) this.filters.category = categoryMatch;
    this.render();
    this.root?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private toggle(title: string): void {
    const key = normalizeKey(title);
    if (this.selected.has(key)) this.selected.delete(key);
    else if (this.selected.size < 3) this.selected.add(key);
    else return;
    trackPortfolioAction('project-compare', `${this.selected.size} project${this.selected.size === 1 ? '' : 's'} selected`);
    this.render();
  }

  private selectFeatured(): void {
    const highlights = document.querySelectorAll<HTMLElement>('.selected-work [data-open-project]');
    this.selected = new Set(Array.from(highlights, el => normalizeKey(el.dataset.openProject)));
    this.render();
    this.root?.querySelector('.project-comparison')?.scrollIntoView({ behavior: 'instant' });
  }

  private categoryOptions(): string[] {
    return [...new Set(this.projects.map((project) => project.category).filter(Boolean))].sort();
  }

  private roleOptions(): string[] {
    return [...new Set(this.projects.map((project) => project.role).filter(Boolean))].sort();
  }

  private stackOptions(): string[] {
    return [...new Set(this.projects.flatMap((project) => project.stack).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }

  private filtered(): ExplorerProject[] {
    return this.projects.filter((project) => (
      (this.filters.year === 'all' || project.year === this.filters.year)
      && (this.filters.category === 'all' || project.category === this.filters.category)
      && (this.filters.role === 'all' || project.role === this.filters.role)
      && (this.filters.stack === 'all' || project.stack.includes(this.filters.stack))
    ));
  }

  private renderSelect(label: string, key: keyof typeof this.filters, options: string[]): string {
    const plural = key === 'category' ? 'categories' : `${label.toLowerCase()}s`;
    return `<label><span>${label}</span><select data-project-filter="${key}"><option value="all">All ${plural}</option>${options.map((option) => `<option value="${escapeHtml(option)}"${this.filters[key] === option ? ' selected' : ''}>${escapeHtml(option)}</option>`).join('')}</select></label>`;
  }

  private renderCard(project: ExplorerProject, index: number): string {
    const title = escapeHtml(project.title);
    const cover = project.element?.querySelector<HTMLImageElement>('.project-img img')?.getAttribute('src');
    const selected = this.selected.has(normalizeKey(project.title));
    const summary = project.element?.dataset.summary || project.category;
    const tags = [project.year === 'Archive' ? '' : project.year, ...project.stack.slice(0, 3)]
      .filter(Boolean).join(' · ') || project.category;
    const imgLoading = index === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
    return `<li>
      <button class="gallery-open" type="button" data-open-project="${title}" aria-haspopup="dialog">
        ${cover ? `<span class="cover"><img src="${escapeHtml(cover)}" alt="" width="1120" height="630" ${imgLoading} decoding="async"></span>` : ''}
        <strong>${title}</strong>
        <small>${escapeHtml(summary)}</small>
      </button>
      <div class="gallery-meta">
        <span>${escapeHtml(tags)}</span>
        <button type="button" data-compare-project="${title}" aria-pressed="${selected}">${selected ? '✓ Selected' : '+ Compare'}</button>
      </div>
    </li>`;
  }

  private render(): void {
    if (!this.root) return;
    const focused = document.activeElement instanceof HTMLElement && this.root.contains(document.activeElement)
      ? document.activeElement : null;
    const focusAttribute = ['data-project-filter', 'data-compare-project', 'data-open-project', 'data-compare-featured', 'data-compare-clear']
      .find((attribute) => focused?.hasAttribute(attribute));
    const focusValue = focusAttribute ? focused?.getAttribute(focusAttribute) : null;
    const filtered = this.filtered();
    const start = this.page * this.pageSize;
    const end = Math.min(filtered.length, start + this.pageSize);
    const years = [...new Set(this.projects.map((project) => project.year))].sort((a, b) => b.localeCompare(a));
    const compared = this.projects.filter((project) => this.selected.has(normalizeKey(project.title)));

    this.root.innerHTML = `
      <div class="project-explorer-filters" aria-label="Filter projects">
        ${this.renderSelect('Year', 'year', years)}
        ${this.renderSelect('Category', 'category', this.categoryOptions())}
        ${this.renderSelect('Role', 'role', this.roleOptions())}
        ${this.renderSelect('Stack', 'stack', this.stackOptions())}
      </div>
      <div class="project-explorer-status" tabindex="-1" aria-live="polite"><strong>${filtered.length}</strong> of ${this.projects.length} projects shown ${filtered.length < this.projects.length ? '<button type="button" data-project-reset>Reset filters</button>' : ''} ${compared.length ? `<button type="button" data-show-comparison>View comparison (${compared.length}/3)</button>` : ''}<button type="button" data-compare-featured>Compare featured projects</button></div>
      <ol class="project-explorer-timeline" aria-label="Filtered projects">
        ${filtered.slice(start, end).map((project, index) => this.renderCard(project, index)).join('') || '<li class="project-explorer-empty">No projects match those filters.</li>'}
      </ol>
      ${filtered.length > this.pageSize ? `<nav class="project-pages" aria-label="Project gallery pages">
        <button type="button" data-project-page="${this.page - 1}" ${start === 0 ? 'disabled' : ''}>Previous</button>
        <span>${start + 1}–${end} of ${filtered.length}</span>
        <button type="button" data-project-page="${this.page + 1}" ${end === filtered.length ? 'disabled' : ''}>Next</button>
      </nav>` : ''}
      <section class="project-comparison" ${compared.length ? '' : 'hidden'} aria-live="polite" aria-labelledby="project-comparison-title">
        <div class="project-comparison-heading"><h4 id="project-comparison-title">Project comparison</h4>${compared.length ? '<button type="button" data-compare-clear>Clear selection</button>' : ''}</div>
        ${compared.length ? `<div class="project-comparison-grid">${compared.map((project) => {
          const proof = getProjectProof(project.title);
          return `<article><h5>${escapeHtml(project.title)}</h5><button type="button" data-compare-project="${escapeHtml(project.title)}" aria-pressed="true">Remove</button><dl><div><dt>Role</dt><dd>${escapeHtml(project.role)}</dd></div><div><dt>Scope</dt><dd>${escapeHtml(project.category)}</dd></div><div><dt>Implementation</dt><dd>${escapeHtml(proof?.architecture || project.stack.slice(0, 4).join(' · ') || 'Project implementation')}</dd></div><div><dt>Outcome</dt><dd>${escapeHtml(proof?.outcome || project.description?.split('Outcome:')[1]?.trim() || 'See project details.')}</dd></div></dl><button type="button" data-open-project="${escapeHtml(project.title)}">View project</button></article>`;
        }).join('')}</div>` : '<p class="project-comparison-empty">Choose up to three projects from the timeline to compare role, scope, complexity, and outcome.</p>'}
      </section>`;

    this.root.querySelectorAll<HTMLButtonElement>('[data-compare-project]').forEach((button) => {
      const selected = button.getAttribute('aria-pressed') === 'true';
      button.disabled = this.selected.size >= 3 && !selected;
      button.setAttribute('aria-label', `${selected ? 'Remove' : 'Compare'} ${button.dataset.compareProject}${selected ? ' from comparison' : ''}`);
      if (button.disabled) button.title = 'Remove a selected project to compare another.';
    });

    // Rendering the results must not drop keyboard users back to the document.
    if (focusAttribute) {
      const replacement = Array.from(this.root.querySelectorAll<HTMLElement>(`[${focusAttribute}]`))
        .find((element) => element.getAttribute(focusAttribute) === focusValue);
      (replacement || this.root.querySelector<HTMLElement>('[data-compare-featured]'))?.focus({ preventScroll: true });
    }
  }
}

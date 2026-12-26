type TimelineFilter = 'all' | 'education' | 'experience' | 'scholarship';

export class TimelineFilters {

  constructor() {
    this.init();
  }

  private init(): void {
    const background = document.querySelector<HTMLElement>('article.background');
    const bar = background?.querySelector<HTMLElement>('.timeline-filter-bar');
    if (!background || !bar) return;

    this.categorizeSections(background);
    bar.addEventListener('click', (event) => {
      const button = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-timeline-filter]');
      if (!button) return;
      this.apply((button.dataset.timelineFilter as TimelineFilter) || 'all');
    });

    window.addEventListener('portfolio:timeline-filter', (event) => {
      const detail = (event as CustomEvent<{ filter?: TimelineFilter }>).detail;
      this.apply(detail?.filter || 'all');
      document.querySelector('article.background')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  private categorizeSections(background: HTMLElement): void {
    background.querySelectorAll<HTMLElement>('.timeline-section').forEach((section) => {
      const title = section.querySelector('.section-title')?.textContent?.toLowerCase() || '';
      if (title.includes('education')) section.dataset.timelineCategory = 'education';
      else if (title.includes('experience')) section.dataset.timelineCategory = 'experience';
      else if (title.includes('scholarship')) section.dataset.timelineCategory = 'scholarship';
    });
  }

  private apply(filter: TimelineFilter): void {
    document.querySelectorAll<HTMLButtonElement>('[data-timeline-filter]').forEach((button) => {
      const isActive = button.dataset.timelineFilter === filter;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    document.querySelectorAll<HTMLElement>('article.background .timeline-section').forEach((section) => {
      const category = section.dataset.timelineCategory || '';
      const isVisible = filter === 'all' || category === filter;
      section.hidden = !isVisible;
    });

    window.dispatchEvent(new CustomEvent('portfolio:analytics', {
      detail: { type: 'page-view', label: `background:${filter}` },
    }));
  }
}

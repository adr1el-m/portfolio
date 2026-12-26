/**
 * Lightweight tactile motion layer:
 * - Cursor-following radial spotlight on cards (--mx, --my)
 * - Subtle magnetic pull on primary CTAs
 * - Respects prefers-reduced-motion and coarse pointers
 */

const SPOTLIGHT_SELECTOR = [
  '.featured-project',
  '.service-item',
  '.selected-work-card',
  '.timeline-content',
  '.stack-item',
  '.project-item > a',
  '.gear-card',
  '.web-destination-card',
  '.achievement-card',
  '.contact-flow-card',
].join(', ');

const MAGNETIC_SELECTOR = '.stage-btn--primary, .recruiter-cta-primary, .nav-cta, .footer-mail';

export class InteractiveMotion {
  private reduced = false;

  init(): void {
    if (typeof window === 'undefined') return;
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (this.reduced || !finePointer) return;

    this.bindSpotlight();
    this.bindMagnetic();
  }

  private bindSpotlight(): void {
    let activeCard: HTMLElement | null = null;

    document.addEventListener('pointermove', (e) => {
      const target = (e.target as Element | null)?.closest<HTMLElement>(SPOTLIGHT_SELECTOR) ?? null;

      if (activeCard && activeCard !== target) {
        activeCard.style.removeProperty('--mx');
        activeCard.style.removeProperty('--my');
        activeCard.classList.remove('is-spotlit');
      }

      activeCard = target;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      target.style.setProperty('--mx', `${x.toFixed(1)}px`);
      target.style.setProperty('--my', `${y.toFixed(1)}px`);
      target.classList.add('is-spotlit');
    }, { passive: true });
  }

  private bindMagnetic(): void {
    let activeEl: HTMLElement | null = null;

    document.addEventListener('pointermove', (e) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(MAGNETIC_SELECTOR) ?? null;

      if (activeEl && activeEl !== el) {
        activeEl.style.removeProperty('--mag-x');
        activeEl.style.removeProperty('--mag-y');
      }

      activeEl = el;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 4;
      const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 3;
      el.style.setProperty('--mag-x', `${dx.toFixed(2)}px`);
      el.style.setProperty('--mag-y', `${dy.toFixed(2)}px`);
    }, { passive: true });
  }
}

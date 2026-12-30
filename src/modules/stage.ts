import { initGear } from './gear';
import { initLiveSites } from './live-sites';
import { navigateToPage } from './portfolio-actions';

export class Stage {
  constructor(private readonly root: HTMLElement) {}

  init(): void {
    const count = this.root.querySelector('[data-count="projects"]');
    if (count) count.textContent = String(document.querySelectorAll('article.projects .project-item').length);

    this.bindAlbum();
    initLiveSites();
    initGear();
    const nav = document.querySelector<HTMLElement>('.site-nav')!;
    const toggle = nav.querySelector<HTMLButtonElement>('.menu-toggle')!;
    const more = nav.querySelector<HTMLDetailsElement>('details')!;
    const close = () => {
      toggle.setAttribute('aria-expanded', 'false');
      more.open = false;
    };
    toggle.addEventListener('click', () => {
      if (toggle.getAttribute('aria-expanded') === 'true') close();
      else toggle.setAttribute('aria-expanded', 'true');
    });
    document.addEventListener('click', event => {
      const target = event.target as Element;
      if (!nav.contains(target) || target.closest('a')) close();
      else if (!more.contains(target)) more.open = false;
    });
    nav.addEventListener('focusout', event => {
      if (event.relatedTarget && !nav.contains(event.relatedTarget as Node)) close();
    });
    nav.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (more.open) {
        more.open = false;
        more.querySelector('summary')?.focus();
      } else {
        close();
        toggle.focus();
      }
    });
    window.addEventListener('portfolio:pagechange', close);
    const sync = () => nav.classList.toggle('pinned', window.scrollY > 24);
    window.addEventListener('scroll', sync, { passive: true });
    sync();

    const honors = () => document.querySelector('#honors-title')?.scrollIntoView({ behavior: 'instant' });
    if (location.hash === '#honors-title') requestAnimationFrame(honors);
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const link = (event.target as Element).closest('a');
      if (link?.matches('[data-all-projects]')) {
        event.preventDefault();
        navigateToPage('projects');
      } else if (link?.matches('[data-honors]')) {
        event.preventDefault();
        navigateToPage('about');
        history.replaceState(history.state, '', '/about#honors-title');
        honors();
      }
    });

    const hero = this.root.querySelector<HTMLElement>('.stage-hero')!;
    const motion = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    hero.addEventListener('pointermove', event => {
      if (!motion.matches) return;
      const box = hero.getBoundingClientRect();
      hero.style.setProperty('--dx', ((event.clientX - box.left) / box.width - 0.5) * 18 + 'px');
      hero.style.setProperty('--dy', ((event.clientY - box.top) / box.height - 0.5) * 12 + 'px');
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      hero.style.removeProperty('--dx');
      hero.style.removeProperty('--dy');
    });
  }

  private bindAlbum(): void {
    const album = document.querySelector<HTMLElement>('.about-portrait');
    if (!album) return;
    const photo = album.querySelector('img')!;
    const caption = album.querySelector('figcaption span')!;
    const photos = [
      [photo.getAttribute('src')!, photo.alt, caption.textContent!],
      ['/images/honors/2025/technovation-summit/2.avif', 'The winning team with their prize', 'Technovation Summit 2025'],
      ['/images/honors/2025/spark-rush/3.avif', 'The Spark Rush team with their certificates', 'Spark Rush 2025'],
      ['/images/honors/2025/dlsu-hackercup/1.avif', 'The team at their laptops during the hackathon', 'DLSU HackerCup 2025'],
    ];
    let current = 0;
    album.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(button => {
      button.addEventListener('click', () => {
        current = (current + Number(button.dataset.step) + photos.length) % photos.length;
        const [src, alt, text] = photos[current];
        photo.src = src;
        photo.alt = alt;
        caption.textContent = text;
      });
    });
  }
}

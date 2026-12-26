import { lockDialogScroll } from './dialog-accessibility';
import { navigateToPage } from './portfolio-actions';

export function initLiveSites(): void {
  const root = document.getElementById('destinations')!;
  const switcher = root.querySelector<HTMLElement>('.site-switch')!;
  const tabs = Array.from(switcher.querySelectorAll<HTMLButtonElement>('[data-site]'));
  const viewer = root.querySelector<HTMLDialogElement>('dialog')!;
  const scroller = viewer.querySelector<HTMLElement>('.viewer-scroll')!;
  const caption = viewer.querySelector<HTMLElement>('[aria-live]')!;
  const device = viewer.querySelector<HTMLButtonElement>('[data-device]')!;
  let release: (() => void) | undefined;
  let active = 0;

  const tours = tabs.map((tab, index) => {
    const panel = document.getElementById(tab.getAttribute('aria-controls')!)!;
    const screen = panel.querySelector<HTMLButtonElement>('.site-screen')!;
    const images = Array.from(screen.querySelectorAll('img'));
    const controls = panel.querySelector('figcaption')!;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    controls.setAttribute('role', 'group');
    let current = 0;

    function enlarge(): void {
      const phone = viewer.classList.contains('phone-view');
      const source = images[current];
      const img = new Image(phone ? 410 : 1360, phone ? 864 : 850);
      img.alt = source.alt;
      img.src = phone ? source.src.replace('.webp', '-phone.webp') : source.src;
      device.title = phone ? 'Show desktop view' : 'Show phone view';
      device.setAttribute('aria-label', device.title);
      caption.textContent = tab.textContent + ' / ' + source.dataset.view;
      scroller.replaceChildren(img);
      scroller.scrollTo(0, 0);
    }

    function select(view: number): void {
      current = (view + images.length) % images.length;
      images.forEach((img, i) => {
        img.hidden = current !== i;
        controls.children[i].setAttribute('aria-pressed', String(current === i));
      });
      screen.setAttribute('aria-label', 'Enlarge ' + tab.textContent + ' · ' + images[current].dataset.view);
      if (viewer.open) enlarge();
    }

    images.forEach((img, i) => {
      const control = document.createElement('button');
      control.type = 'button';
      control.textContent = img.dataset.view!;
      control.addEventListener('click', () => select(i));
      controls.append(control);
    });
    select(0);
    screen.addEventListener('click', () => {
      viewer.classList.toggle('phone-view', matchMedia('(max-width: 700px)').matches);
      viewer.showModal();
      release = lockDialogScroll();
      enlarge();
    });
    tab.addEventListener('click', () => choose(index, true));
    return { panel, enlarge, step: (by: number) => select(current + by) };
  });

  function choose(index: number, update = false): void {
    active = Math.max(0, index);
    tabs.forEach((tab, i) => {
      const selected = i === active;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      tours[i].panel.hidden = !selected;
    });
    root.dataset.current = tabs[active].dataset.site;
    if (update) history.replaceState(history.state, '', '#' + root.dataset.current);
  }

  const fromHash = () => {
    if (viewer.open) viewer.close();
    if (root.classList.contains('active')) choose(tabs.findIndex(tab => tab.dataset.site === location.hash.slice(1)));
  };
  choose(0);
  switcher.hidden = false;
  fromHash();
  window.addEventListener('portfolio:pagechange', fromHash);
  window.addEventListener('hashchange', fromHash);
  switcher.addEventListener('keydown', event => {
    const next: Record<string, number> = {
      ArrowLeft: (active + tabs.length - 1) % tabs.length,
      ArrowRight: (active + 1) % tabs.length,
      Home: 0, End: tabs.length - 1,
    };
    if (typeof next[event.key] !== "number") return;
    event.preventDefault();
    choose(next[event.key], true);
    tabs[active].focus();
  });

  document.querySelectorAll<HTMLAnchorElement>('[data-open-sites]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      navigateToPage('destinations');
      choose(tabs.findIndex(tab => tab.dataset.site === link.dataset.openSites), true);
      tabs[active].focus({ preventScroll: true });
    });
  });
  device.addEventListener('click', () => {
    viewer.classList.toggle('phone-view');
    tours[active].enlarge();
  });
  viewer.addEventListener('click', event => {
    const target = event.target as HTMLElement;
    if (target === viewer || target.closest('[data-close]')) viewer.close();
    const step = target.closest<HTMLElement>('[data-step]')?.dataset.step;
    if (step) tours[active].step(Number(step));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      tours[active].step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  viewer.addEventListener('close', () => {
    release?.();
    scroller.replaceChildren();
  });
}

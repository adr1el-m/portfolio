import { lockDialogScroll } from './dialog-accessibility';

export function initGear(): void {
  const viewer = document.querySelector<HTMLDialogElement>('.gear-viewer')!;
  const frame = viewer.querySelector<HTMLElement>('.gear-frame')!;
  const name = viewer.querySelector('strong')!;
  const detail = viewer.querySelector('span')!;
  const views: { title: string; src: string; alt: string; angle: string }[] = [];
  let current = 0;
  let unlock: (() => void) | undefined;

  function select(index: number): void {
    current = (index + views.length) % views.length;
    const view = views[current];
    const photo = new Image();
    photo.src = view.src;
    photo.alt = view.alt;
    frame.replaceChildren(photo);
    name.textContent = view.title;
    detail.textContent = [view.angle, (current + 1) + ' / ' + views.length].filter(Boolean).join(' · ');
  }

  document.querySelectorAll<HTMLButtonElement>('.gear-photo').forEach(button => {
    const title = button.closest('.gear-card')!.querySelector('.gear-card-title')!.textContent!;
    const { src, alt } = button.querySelector('img')!;
    const start = views.length;
    views.push({ title, src, alt, angle: button.dataset.angles ? 'Angled view' : '' });
    button.dataset.angles?.split(' ').forEach(side => {
      const angle = side === 'front' ? 'Front view' : 'Rear view';
      views.push({ title, src: src.replace('.webp', '-' + side + '.webp'), alt: angle + ' of ' + title, angle });
    });
    button.addEventListener('click', () => {
      select(start);
      viewer.showModal();
      unlock = lockDialogScroll();
    });
  });

  let start: PointerEvent | undefined;
  frame.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    start = event;
    frame.setPointerCapture(event.pointerId);
  });
  frame.addEventListener('pointercancel', () => { start = undefined; });
  frame.addEventListener('pointerup', event => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = undefined;
    if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) select(current + (dx < 0 ? 1 : -1));
  });

  viewer.addEventListener('click', event => {
    const target = event.target as Element;
    if (target === viewer || target.closest('.gear-close')) viewer.close();
    const move = target.closest<HTMLElement>('[data-move]')?.dataset.move;
    if (move) select(current + Number(move));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  viewer.addEventListener('close', () => {
    unlock?.();
    frame.replaceChildren();
  });
  window.addEventListener('portfolio:pagechange', () => {
    if (viewer.open) viewer.close();
  });
}

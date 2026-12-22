/**
 * One highlight that glides between the links of a menu, instead of a background that
 * blinks on and off under each of them. Drawn by `[data-glider]::before` in `motion.css`.
 */
document.querySelectorAll<HTMLElement>('[data-glider]').forEach((menu) => {
  const leave = () => menu.removeAttribute('data-gliding');

  menu.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch' || !(event.target instanceof Element)) return;
    const item = event.target.closest<HTMLElement>('a, button');
    if (!item || !menu.contains(item)) return;
    // The current page has its own highlight
    if (item.getAttribute('aria-current') === 'page') return leave();

    let top = 0;
    for (let node: Element | null = item; node instanceof HTMLElement && node !== menu; node = node.offsetParent) {
      top += node.offsetTop;
    }
    menu.style.setProperty('--glide-y', `${top}px`);
    menu.style.setProperty('--glide-h', `${item.offsetHeight}px`);
    if (menu.hasAttribute('data-gliding')) return;
    // Appear in place: only later moves are animated
    void menu.offsetHeight;
    menu.setAttribute('data-gliding', '');
  });
  menu.addEventListener('pointerleave', leave);
});

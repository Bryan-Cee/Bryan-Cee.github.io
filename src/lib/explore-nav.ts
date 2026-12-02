export function setupExploreNav(links: HTMLElement) {
  const root = links.querySelector<HTMLElement>('.nav-explore');
  const trigger = root?.querySelector<HTMLButtonElement>(
    '.nav-explore__trigger',
  );
  const menu = root?.querySelector<HTMLElement>('#explore-menu');
  if (
    !root ||
    !trigger ||
    !menu ||
    !Object.hasOwn(HTMLElement.prototype, 'popover')
  ) {
    return { sync: (_collapsed: boolean) => {}, close: () => {} };
  }

  let collapsed = false;
  const position = () => {
    if (collapsed || CSS.supports('position-area', 'block-end')) return;
    const anchor = trigger.getBoundingClientRect();
    const box = menu.getBoundingClientRect();
    const top =
      anchor.bottom + 8 + box.height > innerHeight - 16
        ? anchor.top - box.height - 8
        : anchor.bottom + 8;
    menu.style.top = `${Math.max(16, top)}px`;
    menu.style.left = `${Math.max(16, Math.min(anchor.left - 12, innerWidth - box.width - 16))}px`;
  };
  const close = () => {
    if (collapsed) menu.hidden = true;
    else if (menu.matches(':popover-open')) menu.hidePopover();
    trigger.setAttribute('aria-expanded', 'false');
  };
  const sync = (nextCollapsed: boolean) => {
    if (nextCollapsed === collapsed) {
      if (menu.matches(':popover-open')) position();
      return;
    }
    close();
    collapsed = nextCollapsed;
    if (collapsed) {
      menu.removeAttribute('popover');
      trigger.removeAttribute('popovertarget');
      menu.hidden = true;
    } else {
      menu.hidden = false;
      menu.setAttribute('popover', 'auto');
      trigger.setAttribute('popovertarget', menu.id);
      menu.style.removeProperty('top');
      menu.style.removeProperty('left');
    }
  };

  menu.setAttribute('popover', 'auto');
  trigger.setAttribute('popovertarget', menu.id);
  root.setAttribute('data-enhanced', '');
  trigger.hidden = false;
  trigger.addEventListener('click', () => {
    if (!collapsed) return;
    menu.hidden = !menu.hidden;
    trigger.setAttribute('aria-expanded', String(!menu.hidden));
  });
  menu.addEventListener('toggle', () => {
    if (collapsed) return;
    const open = menu.matches(':popover-open');
    trigger.setAttribute('aria-expanded', String(open));
    if (open) position();
  });
  root.addEventListener('focusout', (event) => {
    if (
      event.relatedTarget instanceof Node &&
      !root.contains(event.relatedTarget)
    ) {
      close();
    }
  });
  menu.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) close();
  });
  window.addEventListener(
    'scroll',
    () => {
      if (menu.matches(':popover-open')) position();
    },
    { passive: true },
  );

  return { sync, close };
}

import type {PointerEvent} from 'react';

/**
 * Stores the pointer position on a control as `--x` and `--y` so the glimmer
 * of `button--glossy` can follow it. Works on buttons and styled links.
 */
export function trackPointer(event: PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    '--x',
    `${event.clientX - rect.left}px`
  );
  event.currentTarget.style.setProperty('--y', `${event.clientY - rect.top}px`);
}

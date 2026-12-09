'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const ID = 'scene-fade';
const FADE_MS = 450;

/** Fades the whole screen to black. The black layer lives on <body>, so it survives the client-side page change and SceneFade lifts it on the next page. */
export function fadeToBlack(): Promise<void> {
  let layer = document.getElementById(ID);
  if (!layer) {
    layer = document.createElement('div');
    layer.id = ID;
    layer.setAttribute('aria-hidden', 'true');
    Object.assign(layer.style, { position: 'fixed', inset: '0', zIndex: '9999', background: '#000', opacity: '0', transition: `opacity ${FADE_MS}ms ease`, pointerEvents: 'all' });
    document.body.appendChild(layer);
    void layer.offsetWidth;
  }
  layer.style.opacity = '1';
  return new Promise((resolve) => window.setTimeout(resolve, FADE_MS));
}

/** Clicks the link again, this time letting Next's own handler navigate. */
export function followLink(link: HTMLAnchorElement) {
  link.dataset.fadePass = '1';
  link.click();
  delete link.dataset.fadePass;
}

/** Mounted once in the layout: every in-app link fades to black first, and each new page fades in from black. */
export function SceneFade() {
  const pathname = usePathname();

  useEffect(() => {
    const layer = document.getElementById(ID);
    if (!layer) return;
    const show = window.setTimeout(() => { layer.style.opacity = '0'; layer.style.pointerEvents = 'none'; }, 250);
    const remove = window.setTimeout(() => layer.remove(), 250 + FADE_MS + 50);
    return () => { window.clearTimeout(show); window.clearTimeout(remove); };
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || link.dataset.fadePass || link.dataset.noFade !== undefined) return;
      if (link.target && link.target !== '_self') return;
      if (link.hasAttribute('download') || link.origin !== window.location.origin) return;
      if (link.pathname === window.location.pathname) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      event.preventDefault();
      event.stopPropagation();
      void fadeToBlack().then(() => followLink(link));
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}

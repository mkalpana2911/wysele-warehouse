'use client';

import { useEffect } from 'react';

const CARD_SELECTOR =
  ':is(.rounded-2xl, .rounded-xl).border:not([data-wf-interactive-card]):not(form):not(table):not(input):not(select):not(textarea):not(button):not(a):not([role="dialog"]):not(.fixed):not(.overflow-x-auto)';

export function CardMotionEnhancer() {
  useEffect(() => {
    let activeCard: HTMLElement | null = null;

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const mainEl = target.closest('main');
      if (!mainEl) return;
      if (target.closest('[role="dialog"], .fixed, aside, nav, header')) return;

      let candidate = target.closest(CARD_SELECTOR) as HTMLElement | null;
      while (candidate && mainEl.contains(candidate)) {
        const rect = candidate.getBoundingClientRect();
        const hasTableOrForm = Boolean(
          candidate.querySelector(':scope > table, :scope > form')
        );
        const isReasonableCardSize =
          rect.height >= 48 && rect.height <= 540 && rect.width >= 90;

        if (!hasTableOrForm && isReasonableCardSize) {
          break;
        }
        candidate = candidate.parentElement?.closest(
          CARD_SELECTOR
        ) as HTMLElement | null;
      }

      if (activeCard && activeCard !== candidate) {
        activeCard.removeAttribute('data-wf-card-selected');
      }

      if (candidate && mainEl.contains(candidate)) {
        candidate.setAttribute('data-wf-card-selected', 'true');
        activeCard = candidate;
      } else {
        activeCard = null;
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  return null;
}

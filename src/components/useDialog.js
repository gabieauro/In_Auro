'use client';
import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Comportamento de janela (diálogo): Esc fecha, o foco entra na janela ao abrir,
 * Tab não sai dela, e ao fechar o foco volta para onde estava. Devolve a ref da janela.
 */
export function useDialog(onClose) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const before = document.activeElement;
    const el = ref.current;
    if (el && !el.contains(document.activeElement)) {
      const auto = el.querySelector('[autofocus]');
      const first = auto || [...el.querySelectorAll(FOCUSABLE)].find(n => n.getAttribute('aria-label') !== 'Fechar') || el;
      first.focus({ preventScroll: true });
    }
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = e => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current?.(); return; }
      if (e.key !== 'Tab' || !ref.current) return;
      const items = [...ref.current.querySelectorAll(FOCUSABLE)].filter(n => n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (before && before.focus && document.contains(before)) before.focus({ preventScroll: true });
    };
  }, []);

  return ref;
}

// ============================================
// Modal Component
// ============================================
import { el, on } from '../../utils/dom.js';

export function openModal({ title, content, footer, size = 'md', onClose }) {
    const sizes = { sm: '400px', md: '560px', lg: '720px', xl: '900px' };

    const closeBtn = el('button', { className: 'modal__close', 'aria-label': 'Close modal' }, '×');
    const modalEl = el('div', { className: 'modal', style: { maxWidth: sizes[size] || sizes.md } },
        el('div', { className: 'modal__header' },
            el('h3', { className: 'modal__title' }, title),
            closeBtn
        ),
        el('div', { className: 'modal__body' }, content),
        footer ? el('div', { className: 'modal__footer' }, footer) : ''
    );

    const backdrop = el('div', { className: 'modal-backdrop', role: 'dialog', 'aria-modal': 'true' },
        modalEl
    );

    function close() {
        backdrop.remove();
        if (onClose) onClose();
    }

    on(closeBtn, 'click', close);
    on(backdrop, 'click', (e) => { if (e.target === backdrop) close(); });
    on(document, 'keydown', (e) => { if (e.key === 'Escape') close(); });

    document.body.appendChild(backdrop);

    // Focus trap
    const focusable = modalEl.querySelectorAll('button, input, select, textarea, [tabindex]');
    if (focusable.length) focusable[0].focus();

    return { close, element: modalEl };
}

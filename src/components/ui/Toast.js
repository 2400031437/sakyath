// ============================================
// Toast Notification Component
// ============================================
import { el } from '../../utils/dom.js';

const ICONS = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
let container = null;

function getContainer() {
    if (!container || !document.body.contains(container)) {
        container = el('div', { className: 'toast-container', id: 'toast-container' });
        document.body.appendChild(container);
    }
    return container;
}

export function showToast({ title, message, type = 'info', duration = 4000 }) {
    const toast = el('div', { className: `toast toast--${type}` },
        el('span', { className: 'toast__icon' }, ICONS[type] || 'ℹ'),
        el('div', { className: 'toast__content' },
            el('div', { className: 'toast__title' }, title),
            message ? el('div', { className: 'toast__message' }, message) : ''
        ),
        el('button', { className: 'toast__close', onClick: () => dismiss(toast) }, '×')
    );

    getContainer().appendChild(toast);

    const timer = setTimeout(() => dismiss(toast), duration);
    toast._timer = timer;
}

function dismiss(toast) {
    clearTimeout(toast._timer);
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
}

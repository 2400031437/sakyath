// ============================================
// App Shell — Sidebar + Topbar + Content
// ============================================
import { el } from '../utils/dom.js';
import { renderSidebar } from './Sidebar.js';
import { renderTopbar } from './Topbar.js';
import store from '../state/store.js';

export function renderAppShell(rootEl) {
    rootEl.innerHTML = '';

    const sidebarEl = el('aside', { className: 'app-shell__sidebar', id: 'app-sidebar' });
    const topbarEl = el('header', { className: 'app-shell__topbar', id: 'app-topbar' });
    const contentEl = el('main', { className: 'app-shell__content', id: 'page-content', role: 'main' });
    const overlay = el('div', { className: 'sidebar-overlay', onClick: () => sidebarEl.classList.remove('mobile-open') });

    const mainEl = el('div', { className: 'app-shell__main' }, topbarEl, contentEl);
    const shell = el('div', { className: 'app-shell' }, sidebarEl, overlay, mainEl);

    rootEl.appendChild(shell);

    renderSidebar(sidebarEl);
    renderTopbar(topbarEl);

    // Re-render sidebar on route changes to update active state
    store.subscribe('currentRoute', () => {
        renderSidebar(sidebarEl);
        renderTopbar(topbarEl);
    });

    return contentEl;
}

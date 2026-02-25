// ============================================
// Topbar Component
// ============================================
import { el } from '../utils/dom.js';
import store from '../state/store.js';
import { capitalize } from '../utils/formatters.js';
import { getCurrentPath } from '../router/index.js';

export function renderTopbar(container) {
    const user = store.get('user');
    const theme = store.get('theme');
    const path = getCurrentPath();
    const parts = path.split('/').filter(Boolean);
    const pageTitle = parts.length > 1 ? capitalize(parts[parts.length - 1]) : 'Dashboard';

    container.innerHTML = '';

    const topbar = el('div', { className: 'topbar' },
        // Left
        el('div', { className: 'topbar__left' },
            el('button', {
                className: 'topbar__mobile-toggle',
                'aria-label': 'Toggle menu',
                onClick: () => {
                    const sidebar = document.querySelector('.app-shell__sidebar');
                    sidebar?.classList.toggle('mobile-open');
                },
            }, '☰'),
            el('div', { className: 'topbar__breadcrumb' },
                el('span', {}, capitalize(parts[0] || 'Home')),
                parts.length > 1 ? el('span', {}, ' / ') : '',
                parts.length > 1 ? el('span', { className: 'topbar__breadcrumb-active' }, pageTitle) : ''
            )
        ),
        // Right
        el('div', { className: 'topbar__right' },
            // Search
            el('div', { className: 'topbar__search' },
                el('span', { className: 'topbar__search-icon' }, '🔍'),
                el('input', {
                    className: 'topbar__search-input',
                    placeholder: 'Search...',
                    'aria-label': 'Search',
                })
            ),
            // Theme toggle
            el('button', {
                className: 'topbar__icon-btn',
                title: 'Toggle theme',
                'aria-label': 'Toggle dark/light mode',
                onClick: () => {
                    const newTheme = store.get('theme') === 'dark' ? 'light' : 'dark';
                    store.set('theme', newTheme);
                    renderTopbar(container);
                },
            }, theme === 'dark' ? '☀️' : '🌙'),
            // Notifications
            el('button', {
                className: 'topbar__icon-btn',
                title: 'Notifications',
                'aria-label': 'Notifications',
            },
                '🔔',
                el('span', { className: 'notification-dot' })
            ),
            // User
            el('div', { className: 'topbar__user' },
                el('div', { className: 'topbar__avatar' }, user?.avatar || 'U'),
                el('div', {},
                    el('div', { className: 'topbar__user-name' }, user?.name || 'User'),
                    el('div', { className: 'topbar__user-role' }, capitalize(user?.role || 'user'))
                )
            )
        )
    );

    container.appendChild(topbar);
}

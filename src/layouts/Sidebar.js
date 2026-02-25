// ============================================
// Sidebar Component
// ============================================
import { el, on } from '../utils/dom.js';
import store from '../state/store.js';
import { NAV_ITEMS, ROLES } from '../constants/index.js';
import { navigate, getCurrentPath } from '../router/index.js';

export function renderSidebar(container) {
    const user = store.get('user');
    const role = user?.role || ROLES.USER;
    const items = NAV_ITEMS[role] || [];
    const collapsed = store.get('sidebarCollapsed');

    container.innerHTML = '';
    container.className = `app-shell__sidebar ${collapsed ? 'collapsed' : ''}`;

    const sidebar = el('nav', { className: 'sidebar', 'aria-label': 'Main navigation' },
        // Logo
        el('a', { className: 'sidebar__logo', href: '#', onClick: (e) => { e.preventDefault(); navigate(role === 'admin' ? '/admin/dashboard' : '/user/dashboard'); } },
            el('div', { className: 'sidebar__logo-icon' }, 'C'),
            el('span', { className: 'sidebar__logo-text' }, 'CertifyPro')
        ),
        // Nav
        el('div', { className: 'sidebar__nav' },
            ...items.map(item => {
                if (item.section) {
                    return el('div', { className: 'sidebar__section-label' }, item.section);
                }
                const isActive = getCurrentPath() === item.path;
                const navItem = el('a', {
                    className: `sidebar__nav-item ${isActive ? 'active' : ''}`,
                    href: `#${item.path}`,
                    onClick: (e) => {
                        e.preventDefault();
                        navigate(item.path);
                    },
                },
                    el('span', { className: 'sidebar__nav-icon' }, item.icon),
                    el('span', { className: 'sidebar__nav-label' }, item.label),
                    item.badge ? el('span', { className: 'sidebar__badge' }, String(item.badge)) : ''
                );
                return navItem;
            })
        ),
        // Footer with collapse toggle
        el('div', { className: 'sidebar__footer' },
            el('button', {
                className: 'sidebar__collapse-btn',
                'aria-label': collapsed ? 'Expand sidebar' : 'Collapse sidebar',
                onClick: () => {
                    const newVal = !store.get('sidebarCollapsed');
                    store.set('sidebarCollapsed', newVal);
                    container.classList.toggle('collapsed', newVal);
                }
            },
                el('span', { className: 'sidebar__nav-icon' }, collapsed ? '»' : '«'),
                el('span', { className: 'sidebar__nav-label' }, 'Collapse')
            ),
            el('button', {
                className: 'sidebar__collapse-btn',
                style: { marginTop: '4px', color: 'var(--danger-500)' },
                onClick: () => {
                    store.set('user', null);
                    navigate('/login');
                }
            },
                el('span', { className: 'sidebar__nav-icon' }, '🚪'),
                el('span', { className: 'sidebar__nav-label' }, 'Logout')
            )
        )
    );

    container.appendChild(sidebar);
}

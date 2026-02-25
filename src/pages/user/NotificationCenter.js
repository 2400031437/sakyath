// ============================================
// Notification Center Page
// ============================================
import { el } from '../../utils/dom.js';
import { formatRelativeTime } from '../../utils/formatters.js';
import { showToast } from '../../components/ui/Toast.js';
import api from '../../services/api.js';

export default async function NotificationCenter(container) {
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:200px"></div>';

    const notifications = await api.getNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;

    container.innerHTML = '';

    const typeIcons = { success: '✅', warning: '⚠️', info: 'ℹ️', error: '❌' };

    const page = el('div', {},
        el('div', { className: 'page-header' },
            el('div', { className: 'page-header__left' },
                el('h1', { className: 'page-header__title' }, '🔔 Notification Center'),
                el('p', { className: 'page-header__subtitle' }, `${unreadCount} unread notifications`)
            ),
            el('button', {
                className: 'btn btn--secondary',
                onClick: () => {
                    notifications.forEach(n => n.read = true);
                    document.querySelectorAll('.notification-item.unread').forEach(el => el.classList.remove('unread'));
                    showToast({ title: 'Done', message: 'All notifications marked as read', type: 'success' });
                }
            }, 'Mark All as Read')
        ),
        el('div', { className: 'card', style: { padding: 0, overflow: 'hidden' } },
            ...notifications.map((n, i) => {
                const item = el('div', {
                    className: `notification-item ${n.read ? '' : 'unread'} animate-fade-in-up`,
                    style: { animationDelay: `${i * 0.05}s`, opacity: 0 },
                    onClick: async () => {
                        await api.markNotificationRead(n.id);
                        item.classList.remove('unread');
                    },
                },
                    el('div', { style: { fontSize: '20px', flexShrink: 0 } }, typeIcons[n.type] || 'ℹ️'),
                    el('div', { style: { flex: 1 } },
                        el('div', { style: { fontWeight: 600, fontSize: '14px', marginBottom: '2px' } }, n.title),
                        el('div', { style: { fontSize: '13px', color: 'var(--text-secondary)' } }, n.message),
                        el('div', { style: { fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' } }, formatRelativeTime(n.time))
                    )
                );
                return item;
            })
        )
    );

    container.appendChild(page);
}

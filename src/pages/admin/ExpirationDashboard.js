// ============================================
// Admin Expiration Dashboard
// ============================================
import { el } from '../../utils/dom.js';
import { formatDate, daysUntil } from '../../utils/formatters.js';
import { showToast } from '../../components/ui/Toast.js';
import api from '../../services/api.js';

export default async function ExpirationDashboard(container) {
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:400px"></div>';

    const result = await api.getCertifications();
    const certs = result.data.filter(c => c.expiryDate).sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
    container.innerHTML = '';

    const expired = certs.filter(c => daysUntil(c.expiryDate) < 0);
    const urgent = certs.filter(c => { const d = daysUntil(c.expiryDate); return d >= 0 && d <= 30; });
    const upcoming = certs.filter(c => { const d = daysUntil(c.expiryDate); return d > 30 && d <= 90; });

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, '⏰ Expiration Tracker'),
            el('p', { className: 'page-header__subtitle' }, 'Monitor and manage certificate expirations')
        ),
        el('button', {
            className: 'btn btn--primary', onClick: () => {
                showToast({ title: 'Reminders Sent', message: `Renewal reminders sent to ${urgent.length + expired.length} users`, type: 'success' });
            }
        }, '📧 Send Bulk Reminders')
    );

    const stats = el('div', { className: 'dashboard-grid', style: { gridTemplateColumns: 'repeat(3, 1fr)' } },
        el('div', { className: 'card card--stat card--danger' },
            el('div', { className: 'card__icon card__icon--danger' }, '🔴'),
            el('div', { className: 'card__value' }, String(expired.length)),
            el('div', { className: 'card__label' }, 'Expired')
        ),
        el('div', { className: 'card card--stat card--warning' },
            el('div', { className: 'card__icon card__icon--warning' }, '🟠'),
            el('div', { className: 'card__value' }, String(urgent.length)),
            el('div', { className: 'card__label' }, 'Expiring in 30 Days')
        ),
        el('div', { className: 'card card--stat card--success' },
            el('div', { className: 'card__icon card__icon--success' }, '🟢'),
            el('div', { className: 'card__value' }, String(upcoming.length)),
            el('div', { className: 'card__label' }, 'Expiring in 90 Days')
        )
    );

    // Build cert list sections
    function createSection(title, items, color) {
        if (items.length === 0) return el('div');
        return el('div', { className: 'card', style: { marginTop: '16px' } },
            el('h3', { style: { marginBottom: '16px', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' } },
                el('div', { style: { width: '8px', height: '8px', borderRadius: '50%', background: color } }),
                title, ` (${items.length})`
            ),
            ...items.map(cert => {
                const days = daysUntil(cert.expiryDate);
                return el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-secondary)' } },
                    el('div', {},
                        el('div', { style: { fontWeight: 500, fontSize: '14px' } }, cert.name),
                        el('div', { style: { fontSize: '12px', color: 'var(--text-tertiary)' } }, `${cert.userName} • ${cert.issuer}`)
                    ),
                    el('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } },
                        el('span', { style: { fontSize: '13px', color: 'var(--text-tertiary)' } }, formatDate(cert.expiryDate)),
                        el('span', { className: `badge badge--${days < 0 ? 'danger' : days <= 30 ? 'warning' : 'success'}` },
                            days < 0 ? `Expired ${Math.abs(days)}d ago` : `${days} days`
                        ),
                        el('button', { className: 'btn btn--sm btn--secondary', onClick: () => showToast({ title: 'Reminder Sent', message: `to ${cert.userName}`, type: 'success' }) }, '📧')
                    )
                );
            })
        );
    }

    container.appendChild(header);
    container.appendChild(stats);
    container.appendChild(createSection('Expired Certificates', expired, 'var(--danger-500)'));
    container.appendChild(createSection('Expiring Within 30 Days', urgent, 'var(--warning-500)'));
    container.appendChild(createSection('Expiring Within 90 Days', upcoming, 'var(--success-500)'));
}

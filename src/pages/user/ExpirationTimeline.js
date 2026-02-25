// ============================================
// Expiration Timeline Page
// ============================================
import { el } from '../../utils/dom.js';
import { formatDate, daysUntil } from '../../utils/formatters.js';
import store from '../../state/store.js';
import api from '../../services/api.js';

export default async function ExpirationTimeline(container) {
    const user = store.get('user');
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:300px"></div>';

    const result = await api.getCertifications({ userId: user.id });
    const certs = result.data
        .filter(c => c.expiryDate)
        .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));

    container.innerHTML = '';

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, '📅 Expiration Timeline'),
            el('p', { className: 'page-header__subtitle' }, 'Track your certification expiry dates')
        )
    );

    // Summary cards
    const expired = certs.filter(c => { const d = daysUntil(c.expiryDate); return d !== null && d < 0; });
    const within30 = certs.filter(c => { const d = daysUntil(c.expiryDate); return d !== null && d >= 0 && d <= 30; });
    const within90 = certs.filter(c => { const d = daysUntil(c.expiryDate); return d !== null && d > 30 && d <= 90; });

    const summaryGrid = el('div', { className: 'dashboard-grid', style: { gridTemplateColumns: 'repeat(3, 1fr)' } },
        el('div', { className: 'card card--stat card--danger' },
            el('div', { className: 'card__icon card__icon--danger' }, '🔴'),
            el('div', { className: 'card__value' }, String(expired.length)),
            el('div', { className: 'card__label' }, 'Expired')
        ),
        el('div', { className: 'card card--stat card--warning' },
            el('div', { className: 'card__icon card__icon--warning' }, '🟡'),
            el('div', { className: 'card__value' }, String(within30.length)),
            el('div', { className: 'card__label' }, 'Expiring in 30 Days')
        ),
        el('div', { className: 'card card--stat card--success' },
            el('div', { className: 'card__icon card__icon--success' }, '🟢'),
            el('div', { className: 'card__value' }, String(within90.length)),
            el('div', { className: 'card__label' }, 'Expiring in 90 Days')
        )
    );

    // Timeline
    const timeline = el('div', { className: 'timeline' },
        ...certs.map((cert, i) => {
            const days = daysUntil(cert.expiryDate);
            let dotClass = 'timeline__dot--success';
            let statusText = `${days} days remaining`;

            if (days < 0) { dotClass = 'timeline__dot--danger'; statusText = 'Expired'; }
            else if (days <= 30) { dotClass = 'timeline__dot--danger'; statusText = `${days} days — Urgent`; }
            else if (days <= 90) { dotClass = 'timeline__dot--warning'; statusText = `${days} days remaining`; }

            return el('div', {
                className: 'timeline__item',
                style: { animationDelay: `${i * 0.1}s` },
            },
                el('div', { className: `timeline__dot ${dotClass}` }),
                el('div', { className: 'timeline__content' },
                    el('div', { className: 'timeline__date' }, formatDate(cert.expiryDate)),
                    el('div', { className: 'timeline__title' }, cert.name),
                    el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' } },
                        el('span', { style: { fontSize: '13px', color: 'var(--text-tertiary)' } }, cert.issuer),
                        el('span', {
                            className: `badge badge--${days < 0 ? 'danger' : days <= 30 ? 'danger' : days <= 90 ? 'warning' : 'success'}`,
                        }, statusText)
                    )
                )
            );
        })
    );

    container.appendChild(header);
    container.appendChild(summaryGrid);
    container.appendChild(el('div', { className: 'card', style: { padding: '24px', marginTop: '8px' } },
        el('h3', { style: { marginBottom: '16px', fontSize: '16px', fontWeight: 600 } }, 'Timeline View'),
        timeline
    ));
}

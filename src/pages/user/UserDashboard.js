// ============================================
// User Dashboard Page
// ============================================
import { el, animateCountUp } from '../../utils/dom.js';
import { formatRelativeTime } from '../../utils/formatters.js';
import store from '../../state/store.js';
import api from '../../services/api.js';
import { createRadarChart } from '../../components/charts/Charts.js';

export default async function UserDashboard(container) {
    const user = store.get('user');
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:400px"></div>';

    const [stats, certsRes] = await Promise.all([
        api.getUserStats(user.id),
        api.getCertifications({ userId: user.id }),
    ]);

    container.innerHTML = '';

    // Page header
    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, `Welcome back, ${user.name.split(' ')[0]}! 👋`),
            el('p', { className: 'page-header__subtitle' }, 'Here\'s an overview of your certifications')
        )
    );

    // Stat cards
    const statCards = [
        { label: 'Total Certifications', value: stats.total, icon: '🎓', variant: 'primary', trend: '+2 this month', trendDir: 'up' },
        { label: 'Active', value: stats.active, icon: '✅', variant: 'success', trend: 'All verified', trendDir: 'up' },
        { label: 'Pending Review', value: stats.pending, icon: '⏳', variant: 'warning', trend: 'Awaiting approval', trendDir: '' },
        { label: 'Expiring Soon', value: stats.expired, icon: '⚠️', variant: 'danger', trend: `${stats.expiringIn30} within 30 days`, trendDir: 'down' },
    ];

    const statsGrid = el('div', { className: 'dashboard-grid' },
        ...statCards.map((s, i) => {
            const valueEl = el('div', { className: 'card__value' }, '0');
            const card = el('div', {
                className: `card card--stat card--${s.variant} animate-fade-in-up stagger-${i + 1}`,
                style: { opacity: 0 },
            },
                el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' } },
                    el('div', { className: `card__icon card__icon--${s.variant}` }, s.icon),
                    s.trendDir ? el('span', { className: `card__trend card__trend--${s.trendDir}` },
                        s.trendDir === 'up' ? '↑' : '↓', ' ', s.trend
                    ) : el('span', { className: 'card__trend', style: { color: 'var(--text-tertiary)' } }, s.trend)
                ),
                valueEl,
                el('div', { className: 'card__label' }, s.label)
            );
            setTimeout(() => animateCountUp(valueEl, s.value, 800), 200 + i * 150);
            return card;
        })
    );

    // Main content row
    const row = el('div', { className: 'dashboard-row' });

    // Recent certifications
    const recentCerts = certsRes.data.slice(0, 5);
    const activityFeed = el('div', { className: 'card' },
        el('div', { className: 'dashboard-section__header' },
            el('h3', { className: 'dashboard-section__title' }, 'Recent Certifications')
        ),
        el('div', { className: 'activity-feed' },
            ...recentCerts.map(cert => {
                const statusColors = { active: 'success', pending: 'warning', expired: 'danger', under_review: 'info' };
                return el('div', { className: 'activity-item' },
                    el('div', { className: 'activity-item__icon', style: { background: `rgba(99,102,241,0.1)`, fontSize: '16px' } }, '📜'),
                    el('div', { className: 'activity-item__content' },
                        el('div', { className: 'activity-item__text' },
                            el('strong', {}, cert.name),
                            ' — ', cert.issuer
                        ),
                        el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' } },
                            el('span', { className: `badge badge--${statusColors[cert.status] || 'neutral'}` },
                                el('span', { className: 'badge__dot' }), cert.status.replace('_', ' ')
                            ),
                            el('span', { className: 'activity-item__time' }, `Issued ${formatRelativeTime(cert.issuedDate)}`)
                        )
                    )
                );
            })
        )
    );
    row.appendChild(activityFeed);

    // Skill Radar Chart
    const radarCard = el('div', { className: 'chart-container' },
        el('div', { className: 'chart-container__header' },
            el('h3', { className: 'chart-container__title' }, 'Skill Coverage')
        ),
        el('div', { id: 'skill-radar', style: { display: 'flex', justifyContent: 'center' } })
    );
    row.appendChild(radarCard);

    container.appendChild(header);
    container.appendChild(statsGrid);
    container.appendChild(row);

    // Render radar chart
    setTimeout(() => {
        const radarContainer = document.getElementById('skill-radar');
        if (radarContainer && stats.skills) {
            createRadarChart(radarContainer, stats.skills);
        }
    }, 100);
}

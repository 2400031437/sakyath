// ============================================
// Admin Dashboard Page
// ============================================
import { el, animateCountUp } from '../../utils/dom.js';
import api from '../../services/api.js';
import { createDonutChart, createBarChart } from '../../components/charts/Charts.js';

export default async function AdminDashboard(container) {
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:400px"></div>';

    const analytics = await api.getAnalytics();
    container.innerHTML = '';

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, 'Admin Dashboard 📊'),
            el('p', { className: 'page-header__subtitle' }, 'Platform overview and key metrics')
        )
    );

    // KPI cards
    const kpis = [
        { label: 'Total Certifications', value: analytics.totalCerts, icon: '🎓', variant: 'primary', trend: '+12%', trendDir: 'up' },
        { label: 'Active Certifications', value: analytics.activeCerts, icon: '✅', variant: 'success', trend: 'Verified', trendDir: 'up' },
        { label: 'Pending Approval', value: analytics.pendingCerts, icon: '⏳', variant: 'warning', trend: 'Requires action', trendDir: '' },
        { label: 'Expired', value: analytics.expiredCerts, icon: '⚠️', variant: 'danger', trend: 'Need renewal', trendDir: 'down' },
        { label: 'Total Users', value: analytics.totalUsers, icon: '👥', variant: 'info', trend: '+5%', trendDir: 'up' },
        { label: 'Active Users', value: analytics.activeUsers, icon: '🟢', variant: 'success', trend: 'Online now', trendDir: 'up' },
    ];

    const kpiGrid = el('div', { className: 'dashboard-grid', style: { gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' } },
        ...kpis.map((k, i) => {
            const valueEl = el('div', { className: 'card__value' }, '0');
            const card = el('div', { className: `card card--stat card--${k.variant} animate-fade-in-up stagger-${i + 1}`, style: { opacity: 0 } },
                el('div', { style: { display: 'flex', justifyContent: 'space-between' } },
                    el('div', { className: `card__icon card__icon--${k.variant}` }, k.icon),
                    k.trendDir ? el('span', { className: `card__trend card__trend--${k.trendDir}` }, k.trendDir === 'up' ? '↑' : '↓', ' ', k.trend) : el('span', { style: { fontSize: '12px', color: 'var(--text-tertiary)' } }, k.trend)
                ),
                valueEl,
                el('div', { className: 'card__label' }, k.label)
            );
            setTimeout(() => animateCountUp(valueEl, k.value, 800), 200 + i * 100);
            return card;
        })
    );

    // Charts row
    const chartsRow = el('div', { className: 'dashboard-row' },
        el('div', { className: 'chart-container' },
            el('div', { className: 'chart-container__header' },
                el('h3', { className: 'chart-container__title' }, 'Monthly Certification Trends')
            ),
            el('div', { id: 'bar-chart-container' })
        ),
        el('div', { className: 'chart-container' },
            el('div', { className: 'chart-container__header' },
                el('h3', { className: 'chart-container__title' }, 'By Category')
            ),
            el('div', { id: 'donut-chart-container', style: { display: 'flex', flexDirection: 'column', alignItems: 'center' } })
        )
    );

    // Top Issuers
    const issuersCard = el('div', { className: 'card', style: { marginTop: '24px' } },
        el('h3', { style: { marginBottom: '16px', fontSize: '16px', fontWeight: 600 } }, 'Top Certification Issuers'),
        el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
            ...analytics.issuerBreakdown.slice(0, 5).map((iss, i) => {
                const pct = Math.round((iss.count / analytics.totalCerts) * 100);
                return el('div', {},
                    el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' } },
                        el('span', { style: { fontWeight: 500 } }, iss.name),
                        el('span', { style: { color: 'var(--text-tertiary)' } }, `${iss.count} (${pct}%)`)
                    ),
                    el('div', { className: 'progress-bar' },
                        el('div', { className: 'progress-bar__fill', style: { width: `${pct}%` } })
                    )
                );
            })
        )
    );

    container.appendChild(header);
    container.appendChild(kpiGrid);
    container.appendChild(chartsRow);
    container.appendChild(issuersCard);

    // Render charts after DOM attach
    setTimeout(() => {
        const barEl = document.getElementById('bar-chart-container');
        const donutEl = document.getElementById('donut-chart-container');
        if (barEl) createBarChart(barEl, analytics.monthlyTrend);
        if (donutEl) createDonutChart(donutEl, analytics.categoryBreakdown);
    }, 100);
}

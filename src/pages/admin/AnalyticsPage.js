// ============================================
// Admin Analytics Page
// ============================================
import { el } from '../../utils/dom.js';
import api from '../../services/api.js';
import { createDonutChart, createBarChart } from '../../components/charts/Charts.js';

export default async function AnalyticsPage(container) {
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:400px"></div>';
    const analytics = await api.getAnalytics();
    container.innerHTML = '';

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, '📈 Analytics'),
            el('p', { className: 'page-header__subtitle' }, 'Certification platform insights and reports')
        ),
        el('div', { style: { display: 'flex', gap: '8px' } },
            el('select', { className: 'filter-select' },
                el('option', {}, 'Last 12 Months'),
                el('option', {}, 'Last 6 Months'),
                el('option', {}, 'Last 30 Days')
            ),
            el('button', { className: 'btn btn--secondary' }, '⬇ Export')
        )
    );

    const page = el('div', {},
        header,
        el('div', { className: 'dashboard-row', style: { marginBottom: '24px' } },
            el('div', { className: 'chart-container' },
                el('div', { className: 'chart-container__header' },
                    el('h3', { className: 'chart-container__title' }, 'Certification Issuance vs. Expiry')
                ),
                el('div', { id: 'analytics-bar' })
            ),
            el('div', { className: 'chart-container' },
                el('div', { className: 'chart-container__header' },
                    el('h3', { className: 'chart-container__title' }, 'Category Distribution')
                ),
                el('div', { id: 'analytics-donut', style: { display: 'flex', flexDirection: 'column', alignItems: 'center' } })
            )
        ),
        // Stats cards
        el('div', { className: 'dashboard-grid', style: { gridTemplateColumns: 'repeat(4, 1fr)' } },
            createStatRow('Avg. Cert Lifetime', '2.4 years', '📅'),
            createStatRow('Completion Rate', '87%', '✅'),
            createStatRow('Renewal Rate', '72%', '🔄'),
            createStatRow('Verification Requests', '156', '🔐')
        )
    );

    container.appendChild(page);

    setTimeout(() => {
        const barEl = document.getElementById('analytics-bar');
        const donutEl = document.getElementById('analytics-donut');
        if (barEl) createBarChart(barEl, analytics.monthlyTrend);
        if (donutEl) createDonutChart(donutEl, analytics.categoryBreakdown);
    }, 100);
}

function createStatRow(label, value, icon) {
    return el('div', { className: 'card card--stat card--primary' },
        el('div', { className: 'card__icon card__icon--primary' }, icon),
        el('div', { className: 'card__value', style: { fontSize: '24px' } }, value),
        el('div', { className: 'card__label' }, label)
    );
}

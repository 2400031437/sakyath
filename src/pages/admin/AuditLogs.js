// ============================================
// Admin Audit Logs Page
// ============================================
import { el } from '../../utils/dom.js';
import { formatDateTime } from '../../utils/formatters.js';
import { createDataTable } from '../../components/ui/DataTable.js';
import api from '../../services/api.js';

export default async function AuditLogs(container) {
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:400px"></div>';

    const result = await api.getAuditLogs();
    container.innerHTML = '';

    const typeColors = { approval: 'primary', user_management: 'info', upload: 'success', system: 'neutral', validation: 'warning', settings: 'neutral' };

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, '📝 Audit Logs'),
            el('p', { className: 'page-header__subtitle' }, 'System activity and change history')
        ),
        el('div', { style: { display: 'flex', gap: '8px' } },
            el('select', { className: 'filter-select', id: 'audit-type-filter', onChange: () => filterLogs() },
                el('option', { value: '' }, 'All Types'),
                el('option', { value: 'approval' }, 'Approvals'),
                el('option', { value: 'user_management' }, 'User Management'),
                el('option', { value: 'upload' }, 'Uploads'),
                el('option', { value: 'system' }, 'System'),
                el('option', { value: 'validation' }, 'Validation')
            )
        )
    );

    const table = createDataTable({
        columns: [
            { key: 'action', label: 'Action', render: (val) => `<span style="font-weight:500;color:var(--text-primary)">${val}</span>` },
            { key: 'user', label: 'Performed By' },
            { key: 'target', label: 'Target' },
            { key: 'type', label: 'Type', render: (val) => `<span class="badge badge--${typeColors[val] || 'neutral'}">${val.replace('_', ' ')}</span>` },
            { key: 'timestamp', label: 'Timestamp', render: (val) => formatDateTime(val) },
        ],
        data: result.data,
    });

    container.appendChild(header);
    container.appendChild(table.element);

    async function filterLogs() {
        const type = document.getElementById('audit-type-filter').value;
        const res = await api.getAuditLogs({ type: type || undefined });
        table.setData(res.data);
    }
}

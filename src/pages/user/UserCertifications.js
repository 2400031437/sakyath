// ============================================
// User Certifications List Page
// ============================================
import { el } from '../../utils/dom.js';
import { formatDate } from '../../utils/formatters.js';
import { STATUS_BADGE_MAP } from '../../constants/index.js';
import { createDataTable } from '../../components/ui/DataTable.js';
import store from '../../state/store.js';
import api from '../../services/api.js';

export default async function UserCertifications(container) {
    const user = store.get('user');
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:400px"></div>';

    const result = await api.getCertifications({ userId: user.id });
    container.innerHTML = '';

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, 'My Certifications'),
            el('p', { className: 'page-header__subtitle' }, `${result.total} certifications found`)
        )
    );

    const table = createDataTable({
        columns: [
            { key: 'name', label: 'Certificate', render: (val, row) => `<div style="font-weight:500;color:var(--text-primary)">${val}</div><div style="font-size:12px;color:var(--text-tertiary)">${row.credentialId || ''}</div>` },
            { key: 'issuer', label: 'Issuer' },
            { key: 'category', label: 'Category', render: (val) => `<span class="badge badge--primary">${val}</span>` },
            { key: 'issuedDate', label: 'Issued', render: (val) => formatDate(val) },
            { key: 'expiryDate', label: 'Expires', render: (val) => formatDate(val) },
            {
                key: 'status', label: 'Status', render: (val) => {
                    const v = STATUS_BADGE_MAP[val] || 'neutral';
                    return `<span class="badge badge--${v}"><span class="badge__dot"></span>${val.replace('_', ' ')}</span>`;
                }
            },
        ],
        data: result.data,
    });

    container.appendChild(header);
    container.appendChild(table.element);
}

// ============================================
// Admin User Management Page
// ============================================
import { el } from '../../utils/dom.js';
import { formatDate } from '../../utils/formatters.js';
import { createDataTable } from '../../components/ui/DataTable.js';
import { showToast } from '../../components/ui/Toast.js';
import api from '../../services/api.js';

export default async function UserManagement(container) {
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:400px"></div>';

    const result = await api.getUsers();
    container.innerHTML = '';

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, 'User Management'),
            el('p', { className: 'page-header__subtitle' }, `${result.total} registered users`)
        )
    );

    const table = createDataTable({
        columns: [
            {
                key: 'name', label: 'User', render: (val, row) => {
                    const avatarEl = `<div style="display:flex;align-items:center;gap:10px"><div class="avatar avatar--sm">${row.avatar}</div><div><div style="font-weight:500;color:var(--text-primary)">${val}</div><div style="font-size:12px;color:var(--text-tertiary)">${row.email}</div></div></div>`;
                    return avatarEl;
                }
            },
            { key: 'role', label: 'Role', render: (val) => `<span class="badge badge--${val === 'admin' ? 'primary' : 'info'}">${val}</span>` },
            { key: 'certCount', label: 'Certs', render: (val) => `<span style="font-weight:600">${val}</span>` },
            { key: 'status', label: 'Status', render: (val) => `<span class="badge badge--${val === 'active' ? 'success' : 'danger'}"><span class="badge__dot"></span>${val}</span>` },
            { key: 'joined', label: 'Joined', render: (val) => formatDate(val) },
        ],
        data: result.data,
        actions: [
            {
                label: 'Toggle', icon: '🔄', handler: async (row) => {
                    const newStatus = row.status === 'active' ? 'suspended' : 'active';
                    await api.updateUser(row.id, { status: newStatus });
                    showToast({ title: 'Updated', message: `${row.name} is now ${newStatus}`, type: newStatus === 'active' ? 'success' : 'warning' });
                    refreshTable();
                }
            },
        ],
    });

    container.appendChild(header);
    container.appendChild(table.element);

    async function refreshTable() {
        const res = await api.getUsers();
        table.setData(res.data);
    }
}

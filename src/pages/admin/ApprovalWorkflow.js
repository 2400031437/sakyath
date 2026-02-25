// ============================================
// Admin Approval Workflow — Kanban Board
// ============================================
import { el } from '../../utils/dom.js';
import { formatDate } from '../../utils/formatters.js';
import { showToast } from '../../components/ui/Toast.js';
import api from '../../services/api.js';

export default async function ApprovalWorkflow(container) {
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:400px"></div>';

    const result = await api.getCertifications();
    const allCerts = result.data;
    container.innerHTML = '';

    const columns = [
        { title: 'Pending', status: 'pending', color: 'var(--warning-500)' },
        { title: 'Under Review', status: 'under_review', color: 'var(--info-500)' },
        { title: 'Approved', status: 'active', color: 'var(--success-500)' },
        { title: 'Rejected', status: 'rejected', color: 'var(--danger-500)' },
    ];

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, '✅ Approval Workflow'),
            el('p', { className: 'page-header__subtitle' }, 'Manage certification approval pipeline')
        )
    );

    const kanban = el('div', { className: 'kanban' },
        ...columns.map(col => {
            const items = allCerts.filter(c => c.status === col.status);
            return el('div', { className: 'kanban__column' },
                el('div', { className: 'kanban__column-header' },
                    el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                        el('div', { style: { width: '8px', height: '8px', borderRadius: '50%', background: col.color } }),
                        el('span', { className: 'kanban__column-title' }, col.title)
                    ),
                    el('span', { className: 'kanban__column-count' }, String(items.length))
                ),
                ...items.map((cert, i) => el('div', {
                    className: 'kanban__card animate-fade-in-up',
                    style: { animationDelay: `${i * 0.1}s`, opacity: 0 },
                },
                    el('div', { style: { fontWeight: 600, fontSize: '14px', marginBottom: '8px' } }, cert.name),
                    el('div', { style: { fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '4px' } }, cert.issuer),
                    el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' } },
                        el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px' } },
                            el('div', { className: 'avatar avatar--sm', style: { width: '22px', height: '22px', fontSize: '9px' } }, cert.userName?.[0] || 'U'),
                            el('span', { style: { fontSize: '12px', color: 'var(--text-secondary)' } }, cert.userName)
                        ),
                        col.status === 'pending' || col.status === 'under_review'
                            ? el('div', { style: { display: 'flex', gap: '4px' } },
                                el('button', {
                                    className: 'btn btn--sm btn--primary', onClick: async () => {
                                        await api.updateCertification(cert.id, { status: 'active' });
                                        showToast({ title: 'Approved', message: cert.name, type: 'success' });
                                        container.innerHTML = '';
                                        ApprovalWorkflow(container);
                                    }
                                }, '✓'),
                                el('button', {
                                    className: 'btn btn--sm btn--danger', onClick: async () => {
                                        await api.updateCertification(cert.id, { status: 'rejected' });
                                        showToast({ title: 'Rejected', message: cert.name, type: 'error' });
                                        container.innerHTML = '';
                                        ApprovalWorkflow(container);
                                    }
                                }, '✕')
                            )
                            : el('span', { style: { fontSize: '11px', color: 'var(--text-tertiary)' } }, formatDate(cert.issuedDate))
                    )
                )),
                items.length === 0 ? el('div', { style: { textAlign: 'center', padding: '24px', color: 'var(--text-tertiary)', fontSize: '13px' } }, 'No items') : ''
            );
        })
    );

    container.appendChild(header);
    container.appendChild(kanban);
}

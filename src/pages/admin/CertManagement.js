// ============================================
// Admin Certification Management Page
// ============================================
import { el } from '../../utils/dom.js';
import { formatDate } from '../../utils/formatters.js';
import { STATUS_BADGE_MAP, CERT_CATEGORIES, ISSUERS, CERT_STATUS } from '../../constants/index.js';
import { createDataTable } from '../../components/ui/DataTable.js';
import { openModal } from '../../components/ui/Modal.js';
import { showToast } from '../../components/ui/Toast.js';
import api from '../../services/api.js';

export default async function CertManagement(container) {
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:400px"></div>';

    const result = await api.getCertifications();
    container.innerHTML = '';

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, 'Certification Management'),
            el('p', { className: 'page-header__subtitle' }, `${result.total} certifications in the system`)
        ),
        el('button', { className: 'btn btn--primary', onClick: () => openCertModal() }, '+ Add Certification')
    );

    const table = createDataTable({
        columns: [
            { key: 'name', label: 'Certificate', render: (val, row) => `<div style="font-weight:500;color:var(--text-primary)">${val}</div><div style="font-size:12px;color:var(--text-tertiary)">${row.credentialId || ''}</div>` },
            { key: 'userName', label: 'User' },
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
        actions: [
            { label: '✏️', icon: '✏️', handler: (row) => openCertModal(row) },
            {
                label: '✅', icon: '✅', variant: 'btn--ghost', handler: async (row) => {
                    await api.updateCertification(row.id, { status: 'active' });
                    showToast({ title: 'Approved', message: `${row.name} has been approved`, type: 'success' });
                    refreshTable();
                }
            },
            {
                label: '🗑️', icon: '🗑️', variant: 'btn--ghost', handler: async (row) => {
                    await api.deleteCertification(row.id);
                    showToast({ title: 'Deleted', message: `${row.name} removed`, type: 'info' });
                    refreshTable();
                }
            },
        ],
    });

    container.appendChild(header);
    container.appendChild(table.element);

    async function refreshTable() {
        const newResult = await api.getCertifications();
        table.setData(newResult.data);
    }

    function openCertModal(cert) {
        const isEdit = !!cert;
        const formContent = el('div', {},
            el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' } },
                el('div', { className: 'form-group' },
                    el('label', { className: 'form-label' }, 'Name'),
                    el('input', { className: 'form-input', id: 'modal-cert-name', value: cert?.name || '' })
                ),
                el('div', { className: 'form-group' },
                    el('label', { className: 'form-label' }, 'Issuer'),
                    el('select', { className: 'form-select', id: 'modal-cert-issuer' },
                        el('option', { value: '' }, 'Select...'),
                        ...ISSUERS.map(i => el('option', { value: i, selected: cert?.issuer === i ? 'selected' : undefined }, i))
                    )
                ),
                el('div', { className: 'form-group' },
                    el('label', { className: 'form-label' }, 'Category'),
                    el('select', { className: 'form-select', id: 'modal-cert-category' },
                        el('option', { value: '' }, 'Select...'),
                        ...CERT_CATEGORIES.map(c => el('option', { value: c, selected: cert?.category === c ? 'selected' : undefined }, c))
                    )
                ),
                el('div', { className: 'form-group' },
                    el('label', { className: 'form-label' }, 'Status'),
                    el('select', { className: 'form-select', id: 'modal-cert-status' },
                        ...Object.values(CERT_STATUS).map(s => el('option', { value: s, selected: cert?.status === s ? 'selected' : undefined }, s.replace('_', ' ')))
                    )
                )
            )
        );

        const footer = el('div', { style: { display: 'flex', gap: '8px' } },
            el('button', { className: 'btn btn--secondary', id: 'modal-cancel' }, 'Cancel'),
            el('button', { className: 'btn btn--primary', id: 'modal-save' }, isEdit ? 'Update' : 'Create')
        );

        const modal = openModal({
            title: isEdit ? 'Edit Certification' : 'New Certification',
            content: formContent,
            footer,
        });

        document.getElementById('modal-cancel').addEventListener('click', modal.close);
        document.getElementById('modal-save').addEventListener('click', async () => {
            const data = {
                name: document.getElementById('modal-cert-name').value,
                issuer: document.getElementById('modal-cert-issuer').value,
                category: document.getElementById('modal-cert-category').value,
                status: document.getElementById('modal-cert-status').value,
            };
            if (isEdit) await api.updateCertification(cert.id, data);
            else await api.createCertification(data);
            showToast({ title: isEdit ? 'Updated' : 'Created', message: `${data.name}`, type: 'success' });
            modal.close();
            refreshTable();
        });
    }
}

// ============================================
// Certificate Upload Page
// ============================================
import { el } from '../../utils/dom.js';
import { showToast } from '../../components/ui/Toast.js';
import { required } from '../../utils/validators.js';
import { CERT_CATEGORIES, ISSUERS } from '../../constants/index.js';
import store from '../../state/store.js';
import api from '../../services/api.js';

export default async function CertUpload(container) {
    let selectedFile = null;

    const uploadArea = el('div', { className: 'upload-area', id: 'upload-area' },
        el('div', { className: 'upload-area__icon' }, '📁'),
        el('div', { className: 'upload-area__text' }, 'Drag & drop your certificate here, or click to browse'),
        el('div', { className: 'upload-area__hint' }, 'PDF, JPG, or PNG up to 10MB'),
        el('input', { type: 'file', id: 'file-input', accept: '.pdf,.jpg,.jpeg,.png', style: { display: 'none' } })
    );

    const filePreview = el('div', { id: 'file-preview', style: { display: 'none', marginTop: '12px' } });

    const form = el('form', { id: 'upload-form', onSubmit: handleSubmit, style: { marginTop: '24px' } },
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' } },
            el('div', { className: 'form-group' },
                el('label', { className: 'form-label' }, 'Certificate Name', el('span', { className: 'required' }, '*')),
                el('input', { className: 'form-input', id: 'cert-name', placeholder: 'e.g. AWS Solutions Architect' })
            ),
            el('div', { className: 'form-group' },
                el('label', { className: 'form-label' }, 'Issuing Organization', el('span', { className: 'required' }, '*')),
                el('select', { className: 'form-select', id: 'cert-issuer' },
                    el('option', { value: '' }, 'Select issuer...'),
                    ...ISSUERS.map(iss => el('option', { value: iss }, iss))
                )
            ),
            el('div', { className: 'form-group' },
                el('label', { className: 'form-label' }, 'Category'),
                el('select', { className: 'form-select', id: 'cert-category' },
                    el('option', { value: '' }, 'Select category...'),
                    ...CERT_CATEGORIES.map(cat => el('option', { value: cat }, cat))
                )
            ),
            el('div', { className: 'form-group' },
                el('label', { className: 'form-label' }, 'Credential ID'),
                el('input', { className: 'form-input', id: 'cert-credential', placeholder: 'e.g. AWS-SA-2024-001' })
            ),
            el('div', { className: 'form-group' },
                el('label', { className: 'form-label' }, 'Issue Date', el('span', { className: 'required' }, '*')),
                el('input', { className: 'form-input', type: 'date', id: 'cert-issued' })
            ),
            el('div', { className: 'form-group' },
                el('label', { className: 'form-label' }, 'Expiry Date'),
                el('input', { className: 'form-input', type: 'date', id: 'cert-expiry' })
            )
        ),
        el('div', { className: 'form-group' },
            el('label', { className: 'form-label' }, 'Notes'),
            el('textarea', { className: 'form-textarea', id: 'cert-notes', placeholder: 'Add any additional notes...' })
        ),
        el('div', { style: { display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '16px' } },
            el('button', { className: 'btn btn--secondary', type: 'button' }, 'Cancel'),
            el('button', { className: 'btn btn--primary', type: 'submit', id: 'submit-btn' }, '📤 Upload Certificate')
        )
    );

    const page = el('div', {},
        el('div', { className: 'page-header' },
            el('div', { className: 'page-header__left' },
                el('h1', { className: 'page-header__title' }, 'Upload Certificate'),
                el('p', { className: 'page-header__subtitle' }, 'Submit your certification for verification')
            )
        ),
        el('div', { className: 'card', style: { padding: '32px' } },
            uploadArea, filePreview, form
        )
    );

    container.appendChild(page);

    // Setup drag-and-drop
    const area = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');

    area.addEventListener('click', () => fileInput.click());
    area.addEventListener('dragover', (e) => { e.preventDefault(); area.classList.add('drag-over'); });
    area.addEventListener('dragleave', () => area.classList.remove('drag-over'));
    area.addEventListener('drop', (e) => {
        e.preventDefault();
        area.classList.remove('drag-over');
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
    fileInput.addEventListener('change', (e) => { if (e.target.files[0]) handleFile(e.target.files[0]); });

    function handleFile(file) {
        selectedFile = file;
        const preview = document.getElementById('file-preview');
        preview.style.display = 'flex';
        preview.style.cssText = 'display:flex;align-items:center;gap:12px;padding:12px;background:var(--bg-tertiary);border-radius:var(--radius-md);margin-top:12px;';
        preview.innerHTML = `
      <span style="font-size:24px">📄</span>
      <div style="flex:1">
        <div style="font-weight:500;font-size:14px;">${file.name}</div>
        <div style="font-size:12px;color:var(--text-tertiary)">${(file.size / 1024).toFixed(1)} KB</div>
      </div>
      <span class="badge badge--success">Ready</span>
    `;
        area.innerHTML = '<div style="color:var(--success-500);font-size:24px">✓</div><div class="upload-area__text">File selected! Click to change</div>';
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const name = document.getElementById('cert-name').value;
        const issuer = document.getElementById('cert-issuer').value;
        const issued = document.getElementById('cert-issued').value;

        if (!name.trim()) { showToast({ title: 'Validation', message: 'Certificate name is required', type: 'warning' }); return; }
        if (!issuer) { showToast({ title: 'Validation', message: 'Issuing organization is required', type: 'warning' }); return; }
        if (!issued) { showToast({ title: 'Validation', message: 'Issue date is required', type: 'warning' }); return; }

        const btn = document.getElementById('submit-btn');
        btn.innerHTML = '<span class="spinner"></span> Uploading...';
        btn.disabled = true;

        try {
            const user = store.get('user');
            await api.createCertification({
                name,
                issuer,
                category: document.getElementById('cert-category').value,
                credentialId: document.getElementById('cert-credential').value,
                issuedDate: issued,
                expiryDate: document.getElementById('cert-expiry').value,
                userId: user.id,
                userName: user.name,
            });
            showToast({ title: 'Success!', message: 'Certificate uploaded and submitted for review', type: 'success' });
            btn.innerHTML = '✓ Uploaded';
        } catch (err) {
            showToast({ title: 'Error', message: 'Upload failed', type: 'error' });
            btn.innerHTML = '📤 Upload Certificate';
            btn.disabled = false;
        }
    }
}

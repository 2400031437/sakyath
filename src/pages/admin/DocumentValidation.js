// ============================================
// Admin Document Validation Panel
// ============================================
import { el } from '../../utils/dom.js';
import { showToast } from '../../components/ui/Toast.js';
import api from '../../services/api.js';

export default async function DocumentValidation(container) {
    container.innerHTML = '';

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, '📋 Document Validation'),
            el('p', { className: 'page-header__subtitle' }, 'Upload and validate certificate documents')
        )
    );

    const uploadArea = el('div', { className: 'upload-area', id: 'doc-upload' },
        el('div', { className: 'upload-area__icon' }, '📄'),
        el('div', { className: 'upload-area__text' }, 'Drop a certificate document to validate'),
        el('div', { className: 'upload-area__hint' }, 'PDF, JPG, PNG — We\'ll check format, authenticity, and issuer'),
        el('input', { type: 'file', id: 'doc-file', accept: '.pdf,.jpg,.png', style: { display: 'none' } })
    );

    const progressArea = el('div', { id: 'validation-progress', style: { display: 'none' } });
    const resultArea = el('div', { id: 'validation-result' });

    const page = el('div', {},
        header,
        el('div', { className: 'card', style: { padding: '32px' } },
            uploadArea,
            progressArea,
            resultArea
        )
    );

    container.appendChild(page);

    // Events
    const area = document.getElementById('doc-upload');
    const fileInput = document.getElementById('doc-file');

    area.addEventListener('click', () => fileInput.click());
    area.addEventListener('dragover', (e) => { e.preventDefault(); area.classList.add('drag-over'); });
    area.addEventListener('dragleave', () => area.classList.remove('drag-over'));
    area.addEventListener('drop', (e) => { e.preventDefault(); area.classList.remove('drag-over'); if (e.dataTransfer.files[0]) runValidation(e.dataTransfer.files[0]); });
    fileInput.addEventListener('change', (e) => { if (e.target.files[0]) runValidation(e.target.files[0]); });

    async function runValidation(file) {
        const progress = document.getElementById('validation-progress');
        const result = document.getElementById('validation-result');
        progress.style.display = 'block';
        result.innerHTML = '';

        // Show progress steps
        const steps = ['Analyzing format...', 'Checking authenticity...', 'Matching issuer...', 'Final verification...'];
        progress.innerHTML = '';

        const progressBar = el('div', { className: 'progress-bar', style: { marginBottom: '16px' } },
            el('div', { className: 'progress-bar__fill', id: 'val-progress-fill', style: { width: '0%' } })
        );
        const stepLabel = el('div', { id: 'val-step-label', style: { fontSize: '14px', color: 'var(--text-secondary)', textAlign: 'center' } });
        progress.appendChild(el('div', { style: { marginTop: '24px' } },
            el('div', { style: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' } },
                el('span', { className: 'animate-spin', style: { display: 'inline-block', fontSize: '20px' } }, '⏳'),
                el('span', { style: { fontWeight: 600 } }, `Validating: ${file.name}`)
            ),
            progressBar,
            stepLabel
        ));

        for (let i = 0; i < steps.length; i++) {
            document.getElementById('val-step-label').textContent = steps[i];
            document.getElementById('val-progress-fill').style.width = `${(i + 1) * 25}%`;
            await new Promise(r => setTimeout(r, 700));
        }

        const res = await api.validateDocument(file);
        progress.style.display = 'none';

        const bgColor = res.valid ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.05)';
        const borderColor = res.valid ? 'var(--success-500)' : 'var(--danger-500)';

        result.appendChild(el('div', { style: { marginTop: '24px', padding: '32px', border: `2px solid ${borderColor}`, borderRadius: 'var(--radius-xl)', background: bgColor } },
            el('div', { style: { textAlign: 'center', marginBottom: '24px' } },
                el('div', { style: { fontSize: '48px', marginBottom: '8px' } }, res.valid ? '✅' : '❌'),
                el('h3', { style: { color: res.valid ? 'var(--success-500)' : 'var(--danger-500)' } },
                    res.valid ? 'Document Valid' : 'Validation Failed'
                ),
                el('p', { style: { fontSize: '14px', marginTop: '4px' } }, `Confidence: ${res.confidence}%`)
            ),
            el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' } },
                ...Object.entries(res.details).map(([key, val]) =>
                    el('div', { style: { padding: '12px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)' } },
                        el('div', { style: { fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '4px', textTransform: 'capitalize' } }, key.replace(/([A-Z])/g, ' $1')),
                        el('div', { style: { fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' } },
                            el('span', {}, val === 'Passed' || val === 'Confirmed' || val.includes('Valid') ? '✅' : '⚠️'),
                            val
                        )
                    )
                )
            ),
            el('div', { style: { textAlign: 'center', marginTop: '20px' } },
                el('button', { className: 'btn btn--secondary', onClick: () => { result.innerHTML = ''; } }, 'Validate Another Document')
            )
        ));
    }
}
